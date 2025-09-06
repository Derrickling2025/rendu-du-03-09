const fs = require('fs-extra');
const path = require('path');
const transporter = require('../config/mailer');

const contact = async (req,res)=>{
    const { name,email,message } = req.body;
    const file = req.file;

    let attachments = [];
    if(file){
        attachments.push({ filename:file.originalname, path:file.path });
    }

    // Email vers destinataire principal
    await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: process.env.WELCOME_EMAIL,
        subject:`Contact de ${name}`,
        text:`${message}\nEmail: ${email}\nNom: ${name}`,
        attachments
    });

    // Copie vers l'expéditeur
    await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: email,
        subject:'Votre message a été reçu',
        text:`Merci ${name}, nous avons reçu votre message.`
    });

    res.json({ message:'Message envoyé !' });
};

module.exports = { contact };