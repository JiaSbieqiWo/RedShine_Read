const router = require('express').Router();
const FavoritesModel = require('../model/favoritesModel');
// 导入jwt模块 （jsonwebtoken）
const Jwt = require('../common/token/jwt');

// 增加收藏
// 所需参数：novel_id, token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/favorites/add
router.post('/add', async (req, res) => {
    try {
        const { token, novel_id } = req.body;
        // const token = req.headers['authorization'];
        if (!token) {
            return res.status(401).json({ error: '未提供 Token' });
        }
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();
        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg
            });
        }
        // 获取用户的账号
        const userList_id = user.data;
        if (!userList_id || !novel_id) {
            return res.status(400).json({ error: 'novel_id 未传递' });
        }

        const result = await FavoritesModel.addFavorite(userList_id, novel_id);
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 删除收藏
// 所需参数：novel_id, token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/favorites/delete
router.post('/delete', async (req, res) => {
    try {
        const { novel_id, token } = req.body;
        console.log('取消收藏token', token);
        console.log('取消收藏novel_id',novel_id);
        
        // const token = req.headers['authorization'];
        if (!token) {
            return res.status(401).json({ error: '未提供 Token' });
        }
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();
        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg
            });
        }
        // 获取用户的账号
        const userList_id = user.data;
        console.log("取消收藏userList_id",userList_id);
        if (!userList_id || !novel_id) {
            return res.status(400).json({ error: 'novel_id 未传递' });
        }
        const result = await FavoritesModel.deleteFavorite(userList_id, novel_id);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 查询用户收藏的所有小说
// 参数：token
// 方式：GET
// 地址：http://127.0.0.1:4000/api/favorites/user/soucang
router.get('/user/soucang', async (req, res) => {
    try {
        const { token } = req.query;
        // 检查是否提供了 token
        if (!token) {
            return res.status(400).json({ error: '未提供 Token' });
        }
        // 验证并解密 token
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();
        console.log("查询用户收藏的所有小说userList_id", user.data);
        // 检查 token 是否有效
        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg
            });
        }
        // 获取用户的 userList_id
        const userList_id = user.data;
        // 查询用户收藏的小说
        const favorites = await FavoritesModel.getFavoritesByUser(userList_id);
        console.log("查询用户收藏的所有小说favorites", favorites);
        res.status(200).json({ message: '查询成功', data: favorites });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 把图片路由挂在系统对象上
module.exports = router;