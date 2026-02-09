import e from "express";
import { addUser, Login, Logout, Profile, Verify } from "../controller/user.controller.js";

const UserRoutes = e.Router();

UserRoutes.post('/', addUser);
UserRoutes.post('/login', Login);
UserRoutes.post('/verify', Verify);
UserRoutes.get('/logout', Logout);
UserRoutes.get('/me', Profile);

export default UserRoutes;