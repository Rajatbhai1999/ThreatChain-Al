const { Ollama } = require("ollama");

const ollama = new Ollama({
    host: "http://127.0.0.1:11434"
});

const analyzeVulnerability = async (vulnerability) => {
    try {
        const prompt = `
You are a professional cybersecurity vulnerability analyst.

Analyze the following OWASP ZAP security finding.

Vulnerability Title:
${vulnerability.title}

Risk:
${vulnerability.risk}

Confidence:
${vulnerability.confidence}

URL:
${vulnerability.url}

HTTP Method:
${vulnerability.method}

Parameter:
${vulnerability.parameter}

Description:
${vulnerability.description}

Existing ZAP Solution:
${vulnerability.solution}

CWE:
${vulnerability.cweId}

WASC:
${vulnerability.wascId}

Return ONLY valid JSON.

The JSON must contain exactly these fields:

{
  "priority": "Critical | High | Medium | Low",
  "severityReason": "Reason for the assigned priority",
  "technicalExplanation": "Technical explanation",
  "businessImpact": "Potential business or organizational impact",
  "recommendedFix": "Practical remediation steps",
  "falsePositiveLikelihood": "Low | Medium | High",
  "confidence": "Low | Medium | High"
}

Rules:
1. Use only the supplied vulnerability information.
2. Do not invent evidence.
3. Do not claim exploitation occurred unless the evidence says so.
4. Clearly distinguish facts from reasonable security inference.
5. Keep the response concise.
`;

        const response = await ollama.chat({
            model: "qwen3:1.7b",

            messages: [
                {
                    role: "system",
                    content:
                        "You are an application security analyst. Return only valid JSON."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],

            format: "json",

            options: {
                temperature: 0.2
            }
        });

        const text = response.message.content;

        const analysis = JSON.parse(text);

        return {
            success: true,
            analysis
        };

    } catch (error) {

        console.error(
            "Ollama vulnerability analysis error:",
            error.message
        );

        return {
            success: false,
            error: error.message
        };
    }
};

module.exports = {
    analyzeVulnerability
};