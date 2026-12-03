const SibApiV3Sdk = require("sib-api-v3-sdk");

const sendEmail = async ({ to, subject, text }) => {
    if (!process.env.BREVO_API_KEY) {
        if (process.env.NODE_ENV === "development") {
            console.warn("BREVO_API_KEY is not set; email is shown in backend logs for local development.");
            console.log(`LOCAL EMAIL to=${to} subject=${subject}\n${text}`);
            return;
        }
        throw new Error("Email is not configured. Set BREVO_API_KEY.");
    }

    const client = SibApiV3Sdk.ApiClient.instance;
    client.authentications["api-key"].apiKey = process.env.BREVO_API_KEY;
    const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
    try {
        await apiInstance.sendTransacEmail({
            sender: { email: "monureddig@gmail.com", name: "F3" },
            to: [{ email: to }],
            subject,
            textContent: text,
        });
        console.log("Mail sent successfully");
    } catch (err) {
        console.error("MAIL ERROR:", err);
        throw err;
    }
};

module.exports = sendEmail;
