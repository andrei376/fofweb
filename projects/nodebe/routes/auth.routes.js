// const controller = require("../controllers/auth.controller");
const controller = await import("../controllers/auth.controller.js");
const config = await import("../config/auth.config.js");

//module.exports = 
export default function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      config.TOKEN_HEADER_KEY + ", Origin, Content-Type, Accept"
    );
    next();
  });

  app.post("/api/auth/signin", controller.signin);
};
