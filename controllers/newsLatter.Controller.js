const fs = require('fs-extra');
const path = require('path');
const mailjet = require('../config/mailjet');
const newsletterFile = path.join(__dirname,'../db/newsletter.json');

const sendNewsletter = async (req,res)=>{
    const { recipients, subject, content } = req.body;
    if(!recipients || !subject || !content) return res.status(400).json({ message:'Champs manquants' });

    const emails = recipients.split(/[;,]/).map(e=>e.trim()).filter(e=>e);

    try{
        const request = mailjet.post("send", {'version': 'v3.1'}).request({
            "Messages":[
                {
                    "From": { "Email": process.env.NEWSLETTER_SENDER, "Name":"Newsletter" },
                    "To": emails.map(e=>({Email:e})),
                    "Subject": subject,
                    "TextPart": content,
                    "HTMLPart": `<p>${content}</p>`
                }
            ]
        });
        await request;

        // Historique
        const history = await fs.readJson(newsletterFile).catch(()=>[]);
        history.push({ emails, subject, content, date:new Date() });
        await fs.writeJson(newsletterFile, history, { spaces:2 });

        res.json({ message:'Newsletter envoyée !' });
    }catch(err){
        res.status(500).json({ message:'Erreur envoi newsletter', err:err.message });
    }
};

module.exports = { sendNewsletter };