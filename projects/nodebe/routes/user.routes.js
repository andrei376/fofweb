//const { authJwt } = require("../middleware");
//import middleware from "../middleware/index.js";
import { authJwt } from "../middleware/index.js";

//const { authJwt } = middleware;

const controller = await import("../controllers/user.controller.js");
const { default: config } = await import("../config/auth.config.js");

//module.exports = 
export default function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      config.TOKEN_HEADER_KEY + ", Origin, Content-Type, Accept"
    );
    next();
  });

  app.get("/api/test/all", controller.allAccess);

  app.get(
    "/api/test/user",
    [authJwt.verifyToken],
    controller.userBoard
  );

  app.post(
    '/api/feeds',
    [authJwt.verifyToken],
    controller.getFeeds
  );

  app.get(
    '/api/tagstbl',
    [authJwt.verifyToken],
    controller.getTagsTable
  );

  app.post(
    '/api/feedname',
    [authJwt.verifyToken],
    controller.getFeedName
  );

  app.post(
    '/api/items',
    [authJwt.verifyToken],
    controller.getItems
  );

  app.post(
    '/api/itemcount',
    [authJwt.verifyToken],
    controller.getItemCount
  );

  app.post(
    '/api/mark_read',
    [authJwt.verifyToken],
    controller.markRead
  );

  app.post(
    '/api/del_tag',
    [authJwt.verifyToken],
    controller.delTag
  );

  app.post(
    '/api/toggle_fav',
    [authJwt.verifyToken],
    controller.toggleFav
  );
};
