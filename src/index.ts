import express from "express";
import jwt from "jsonwebtoken";
import { userModel, contentModel, linkModel } from "./db";
import { JWT_PASS } from "./config";
import { userMiddleware } from "./middelware";
import { random } from "./utils";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cors());

app.post("/api/v1/signup", async (req, res) => {
  const { username, password } = req.body;

  try {
    await userModel.create({
      username: username,
      password: password,
    });

    res.status(201).json({
      message: "User created successfully",
    });
  } catch (e) {
    res.status(400).json({
      message: "User already exists",
    });
  }
});

app.post("/api/v1/login", async (req, res) => {
  const { username, password } = req.body;

  const existingUser = await userModel.findOne({
    username: username,
    password: password,
  });

  if (existingUser) {
    const token = jwt.sign({ id: existingUser._id }, JWT_PASS);

    res.status(200).json({
      token,
    });
  } else {
    res.status(403).json({
      message: "Invalid credentials",
    });
  }
});

app.post("/api/v1/content", userMiddleware, async (req, res) => {
  const title = req.body.title;
  const link = req.body.link;

  
  await contentModel.create({
    title: title,
    link: link,
    tags: [],
    type: req.body.type,
    //@ts-ignore
    userId: req.userId, // Assuming req.userId is set by the middleware
  });
  res.status(201).json({
    message: "Content created successfully",
  });
});

app.get("/api/v1/content", userMiddleware, async (req, res) => {
  //@ts-ignore
  const userId = req.userId; // Assuming req.userId is set by the middleware

  const content = await contentModel
    .find({ userId: userId })
    .populate("userId", "username");

  res.status(200).json({
    message: "Content fetched successfully",
    content: content,
  });
});

app.get("/api/v1/tweets", userMiddleware, async (req, res) => {
  //@ts-ignore
  const userId = req.userId; // Assuming req.userId is set by the middleware

  const content = await contentModel
    .find({  type: "Twitter" })
    .populate("userId", "username");

  res.status(200).json({
    message: "Content fetched successfully",
    content: content,
  });

})

app.get("/api/v1/youtube", userMiddleware, async (req, res) => {
  //@ts-ignore
  const userId = req.userId; // Assuming req.userId is set by the middleware

  const content = await contentModel.find({ type: "Youtube" }).populate("userId", "username");

  res.json({
    message: "Content fetched successfully",
    content: content,
  })
})

app.delete("/api/v1/content", userMiddleware, async (req, res) => {
  const contentId = req.body.contentId;
  await contentModel.deleteMany({
    contentId,
    //@ts-ignore
    userId: req.userId,
  });
  res.json({
    message: "Content deleted successfully",
  });
});

app.post("/api/v1/brain/share", userMiddleware, async (req, res) => {
  const { share } = req.body;


    if(share) {
      try{
        const existingUser = await linkModel.findOne({
          //@ts-ignore
          userId: req.userId,
        })

        const linkHash = existingUser?.hash

        if(existingUser) {
          res.json({
            message: "Link already exists",
            link: linkHash
          })

          return;
        }

        const hash = random(10);

        await linkModel.create({
          hash: hash,
          //@ts-ignore
          userId: req.userId,
        })

        res.json({
          message: "Link created successfully",
          link: hash
        })
      } catch(e) {
        res.status(500).json({
          message: "Internal server error",
        });
      }
    } else {
      await linkModel.deleteOne({
        //@ts-ignore
        userId: req.userId,
      })

      res.json({
        message: "Link deleted successfully",
      })
    }
});

app.get("/api/v1/brain/:sharelink", async (req, res) => {
  const hash = req.params.sharelink;

  const link = await linkModel.findOne({ hash: hash });

  if (!link) {
    res.json({
      message: "Link not found",
    });
    return;
  }

  const content = await contentModel.findOne({ userId: link.userId });
  const user = await userModel.findOne({ _id: link.userId });

  res.json({
    username: user?.username,
    content: content
  });
});


app.listen(3000, () => {
  console.log("server is running on port 3000");
});
