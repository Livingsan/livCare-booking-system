const User = require('../models/User');

const OLLAMA_URL = 'http://127.0.0.1:11434/api/generate';
const MODEL = 'mistral';

const callOllama = async (prompt) => {
    try {
        const response = await fetch(OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL,
                prompt: prompt,
                stream: false
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.response;
    } catch (error) {
        console.error('Ollama connection error:', error.message);
        throw new Error('Failed to communicate with local AI model. Ensure Ollama is running.');
    }
};

// @desc    Check symptoms, triage, and recommend doctors
// @route   POST /api/ai/symptom-checker
// @access  Private
const symptomChecker = async (req, res) => {
    const { symptoms } = req.body;

    if (!symptoms || typeof symptoms !== 'string') {
        return res.status(400).json({ message: 'Valid symptoms text is required' });
    }

    // Limit input length to prevent token exhaustion / injection attacks
    const sanitizedSymptoms = symptoms.slice(0, 500).replace(/["\\]/g, ' ');

    try {
        // Fetch available specializations from DB to give the AI context
        const doctorsInDb = await User.find({ role: 'doctor' }).select('specialization name feesPerConsultation');
        const availableSpecializations = [...new Set(doctorsInDb.map(d => d.specialization))];

        const prompt = `You are a medical triage assistant. A patient reports the following symptoms: "${sanitizedSymptoms}". 
Analyze the symptoms and provide a short, professional assessment. 
Also, specify the most likely medical specialization they should consult from this list: ${availableSpecializations.join(', ')}.
Format your response exactly as valid JSON with two keys: "assessment" (string) and "specialization" (string). Do not include markdown code blocks or any other text.`;

        const responseText = await callOllama(prompt);
        
        let result;
        try {
            const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            result = JSON.parse(cleanText);
        } catch (e) {
            result = {
                assessment: responseText,
                specialization: availableSpecializations[0] || "General Physician"
            };
        }

        // Clean up specialization string to match robustly
        let matchedSpecialty = availableSpecializations.find(s => {
            const dbSpec = s.toLowerCase();
            const aiSpec = result.specialization.toLowerCase();
            // Match if one is a substring of the other (e.g. "neurology" in "neurologys" or vice-versa)
            return dbSpec.includes(aiSpec) || aiSpec.includes(dbSpec);
        }) || result.specialization;

        // Find doctors matching this specialization
        const recommendedDoctors = doctorsInDb.filter(
            d => d.specialization.toLowerCase() === matchedSpecialty.toLowerCase()
        );

        res.json({
            assessment: result.assessment,
            specialization: matchedSpecialty,
            doctors: recommendedDoctors
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Predict no-show probability for an appointment
// @route   POST /api/ai/predict-no-show
// @access  Private (Doctor/Admin)
const predictNoShow = async (req, res) => {
    const { date, time, reason, patientAge } = req.body;

    try {
        const prompt = `You are an AI assistant helping a clinic manage their schedule. 
Evaluate the risk of a "no-show" for an appointment with these details:
Date: ${date}
Time: ${time}
Reason for visit: ${reason || 'Not specified'}
Patient Age: ${patientAge || 'Unknown'}

Consider factors like time of day, day of week, and reason severity. 
Return your response EXACTLY as valid JSON with two keys: "riskLevel" (string: "Low", "Medium", or "High") and "reasoning" (string, max 2 sentences). Do not include markdown blocks.`;

        const responseText = await callOllama(prompt);
        
        let result;
        try {
            const cleanText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            result = JSON.parse(cleanText);
        } catch (e) {
            result = {
                riskLevel: "Medium",
                reasoning: "Failed to parse AI response. " + responseText.substring(0, 50)
            };
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    symptomChecker,
    predictNoShow
};
