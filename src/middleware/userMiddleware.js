import jwt from "jsonwebtoken";
import User  from "../models/User.js";



// In userMiddleware.js or directly in your route
const userMiddleware = async (req, res, next) => {
  try {
    // Set headers to prevent caching
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    const { token } = req.cookies;
    if (!token) throw new Error("Token is not present");

    const payload = jwt.verify(token, process.env.JWT_KEY);
    const { _id } = payload;
    if (!_id) throw new Error("Invalid token");

    const result = await User.findById(_id);
    if (!result) throw new Error("User doesn't exist");

    req.result = result;
    next();
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};


export default userMiddleware;