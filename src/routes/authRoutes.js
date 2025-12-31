import express from "express";
import { register, login, logout,updateUser } from "../controllers/authController.js";
import userMiddleware from "../middleware/userMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.put("/update", userMiddleware, updateUser);

router.get('/check', userMiddleware, (req, res) => {

    const reply = {
        firstName: req.result.firstName,
        emailId: req.result.emailId,
        _id: req.result._id
    };

    res.status(200).json({
        user: reply,
        message: "Valid User"
    });
});


export default router;
