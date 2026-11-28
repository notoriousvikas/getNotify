import authClient from "../../config/google.js"
import { User } from "../../models/user.model.js";
import {generateToken} from "../../utils/generateToken.js"


export const googleLogin =async (code) => {
    const {tokens} = await authClient.getToken(code);
    if(!tokens.id_token){
        throw new Error("login failed try again later")
    }
    const ticket = await authClient.verifyIdToken({
        idToken:tokens.id_token,
        audience:process.env.GOOGLE_CLIENT_ID
    })
    const payload = ticket.getPayload();
       if (!payload || !payload.email || payload.email_verified !== true) {
        throw new Error("Google email is not verified");
    }

        const {
        sub: googleId,
        name,
        email,
        picture
    } = payload;
    let user = await User.findOne({googleId:googleId})
    if(!user){
        user = await User.findOne({email:email})
        if(user){
            if(user.googleId && user.googleId !== googleId){
                throw new Error("email is already linked elseWhere")
            }
            user.googleId = googleId;
            await user.save();
        }
    }
    if(!user){
        const user = await User.create({
                  name: name || email.split("@")[0],
            email: email.toLowerCase(),
            googleId,
      
            isEmailVerified: true,
            authProvider: "google"
        })
    }
    const genToken = await generateToken(res,user,"user logged in succesfully")
    return {user, ...genToken}
}
export const googleCallback = async (req, res) => {
    try {
        const { code } = req.query;

        const result = await googleLogin(code);

        return res.redirect(
            `${process.env.FRONTEND_URL}/dashboard`
        );

    } catch (error) {
        console.error(error);

        return res.redirect(
            `${process.env.FRONTEND_URL}/login?error=google_auth_failed`
        );
    }
};