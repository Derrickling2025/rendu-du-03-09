const transporter = require('../config/mailer');
const { welcomeEmail } = require('../utils/emailTemplates');

const welcome = async (req,res)=>{
    const { name,email } = req.body;
    if(!name || !email) return res.status(400).json({ message:'Nom et email requis' });

    await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: email,
        subject:'Bienvenue !',
        html: welcomeEmail(name)
    });

    res.json({ message:'Email de bienvenue envoyé !' });
};

module.exports = { welcome };