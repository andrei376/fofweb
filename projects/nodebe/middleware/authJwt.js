//const jwt = import("jsonwebtoken");
import jwt from "jsonwebtoken";

//const config = import("../config/auth.config.js");
import config from "../config/auth.config.js";

export const verifyToken = (req, res, next) => {
  let token = req.headers[config.TOKEN_HEADER_KEY];

  if (!token) {
    return res.status(403).send({
      message: "No token provided!"
    });
  }

  const bearer = token.split(' ');
  token = bearer[1];

  if (!token) {
    return res.status(403).send({
      message: "No token provided!"
    });
  }

  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      return res.status(401).send({
        message: "Unauthorized!"
      });
    }
    // console.log('decode=', decoded);
    req.userId = decoded.id;
    req.username = decoded.username;
    req.roles = decoded.roles;
    next();
  });
};

// const authJwt = {
//   verifyToken: verifyToken
// };
const authJwt = { verifyToken };

//module.exports = authJwt;
export default authJwt;