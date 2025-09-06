const fs = require('fs-extra');
const path = require('path');
const { hashPassword } = require('../utils/hash');
const { generateToken } = require('../utils/token');

const transporter = require('../config/mailer'); // Nodemailer configuré
const { verificationEmail, resetPasswordEmail } = require('../utils/emailTemplates');

const usersFile = path.join(__dirname,'../db/users.json');
const tokensFile = path.join(__dirname,'../db/tokens.json');

const register = async (req,res)=>{
    const { name,email,password } = req.body;
    const users = await fs.readJson(usersFile).catch(()=>[]);
    if(users.find(u=>u.email===email)) return res.status(400).json({ message:'Email déjà utilisé' });

    const hashed = await hashPassword(password);
    const newUser = { id: generateToken(), name, email, password:hashed, status:'pending' };
    users.push(newUser);
    await fs.writeJson(usersFile,users,{ spaces:2 });

    const token = generateToken();
    const tokens = await fs.readJson(tokensFile).catch(()=>[]);
    tokens.push({ token,email,expires:Date.now()+15*60*1000,used:false });
    await fs.writeJson(tokensFile,tokens,{ spaces:2 });

    await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: email,
        subject:'Validation de votre compte',
        html: verificationEmail(name,token)
    });

    res.json({ message:'Compte créé. Vérifiez votre email.' });
};

const verify = async (req,res)=>{
    const { token } = req.query;
    const tokens = await fs.readJson(tokensFile).catch(()=>[]);
    const t = tokens.find(t=>t.token===token && !t.used && t.expires>Date.now());
    if(!t) return res.status(400).send("Token invalide ou expiré");

    const users = await fs.readJson(usersFile);
    const user = users.find(u=>u.email===t.email);
    user.status='active';
    await fs.writeJson(usersFile,users,{ spaces:2 });

    t.used=true;
    await fs.writeJson(tokensFile,tokens,{ spaces:2 });

    res.send("Compte validé !");
};

const forgotPassword = async (req,res)=>{
    const { email } = req.body;
    const users = await fs.readJson(usersFile).catch(()=>[]);
    const user = users.find(u=>u.email===email);
    if(user){
        const token = generateToken();
        const tokens = await fs.readJson(tokensFile).catch(()=>[]);
        tokens.push({ token,email,expires:Date.now()+15*60*1000,used:false });
        await fs.writeJson(tokensFile,tokens,{ spaces:2 });

        await transporter.sendMail({
            from: process.env.MAIL_USER,
            to: email,
            subject:'Réinitialisation du mot de passe',
            html: resetPasswordEmail(user.name,token)
        });
    }
    res.json({ message:'Si cet email existe, un lien a été envoyé.' });
};

const resetPassword = async (req,res)=>{
    const { token,password } = req.body;
    const tokens = await fs.readJson(tokensFile).catch(()=>[]);
    const t = tokens.find(t=>t.token===token && !t.used && t.expires>Date.now());
    if(!t) return res.status(400).json({ success:false, message:"Token invalide ou expiré" });

    const users = await fs.readJson(usersFile);
    const user = users.find(u=>u.email===t.email);
    user.password = await hashPassword(password);
    await fs.writeJson(usersFile,users,{ spaces:2 });

    t.used=true;
    await fs.writeJson(tokensFile,tokens,{ spaces:2 });

    res.json({ success:true, message:'Mot de passe réinitialisé !' });
};

module.exports = { register, verify, forgotPassword, resetPassword };