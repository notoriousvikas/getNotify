import  {OAuth2Client} from 'google-auth-library';


const oAuth2Client = new OAuth2Client({   clientId: keys.web.client_id,
      clientSecret: keys.web.client_secret,
      redirectUri: keys.web.redirect_uris[0]});

export default oAuth2Client