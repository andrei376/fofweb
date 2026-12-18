//const express = import('express');
const { default: express } = await import('express');
const { default: bodyParser }    = await import('body-parser');
const { default: cors } = await import('cors');

const app = express();
const port = 3080;

//let RateLimit = import('express-rate-limit');
let { default: RateLimit } = await import('express-rate-limit');
let limiter = RateLimit({
  windowMs: 1*60*1000, // 1 minute
  max: 400
});

let corsOptions = {
  origin: "http://localhost:4200"
};

// apply rate limiter to all requests
app.set('trust proxy', 1);
app.use(limiter);
app.use(cors(corsOptions));
// app.options('*', cors());

app.use(bodyParser.json({limit: '10mb', extended: true}));
app.use(bodyParser.urlencoded({limit: '10mb', extended: true}));

app.get('/', (req,res) => {
  res.json('App Works !!!!');
});

// routes
//require('./routes/auth.routes')(app);
import authRoutes from './routes/auth.routes.js';

authRoutes(app);

//require('./routes/user.routes')(app);
import userRoutes from "./routes/user.routes.js";

userRoutes(app);


//const db = require("./models");
const { default: db } = await import("./models/index.js");

db.sequelize.sync({force: false, alter: false});

app.listen(port, () => {
  console.log(`Server listening on the port::${port}`);
});
