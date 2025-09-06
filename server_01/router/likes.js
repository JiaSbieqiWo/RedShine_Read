const router = require('express').Router();
const LikesModel = require('../model/likesModel');
// const likesModel = new LikesModel();

// 对评论点赞
// 参数：userList_id,comment_id
// 方式：POST
// 地址：http://127.0.0.1:4000/api/likes/like
router.post('/like', async (req, res) => {
    try {
        const { userList_id, comment_id } = req.body;
        if (!userList_id || !comment_id) {
            return res.status(400).json({ error: 'userList_id and comment_id 未传递' });
        }
        const like = await LikesModel.addLike(userList_id, comment_id);
        res.status(201).json(like);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// 查询评论点赞数量
// 参数：comment_id
// 方式：GET
// 地址：http://127.0.0.1:4000/api/likes/count
router.get('/count', async (req, res) => {
    try {
        const { comment_id } = req.query;
        if (!comment_id) {
            return res.status(400).json({ error: 'comment_id 未传递' });
        }
        const count = await LikesModel.getLikeCount(comment_id);
        res.status(200).json({
            code: 200,
            msg:'查询成功',
            data: count
        })
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 对评论取消点赞
// 参数：userList_id,comment_id
// 方式：POST
// 地址：http://127.0.0.1:4000/api/likes/unlike
router.post('/unlike', async (req, res) => {
    try {
        const { userList_id, comment_id } = req.body;
        if (!userList_id || !comment_id) {
            return res.status(400).json({ error: 'userList_id and comment_id 未传递' });
        }
        const like = await LikesModel.deleteLike(userList_id, comment_id);
        res.status(200).json(like);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 查询该评论是否被用户点赞
// 参数：userList_id,comment_id
// 方式：GET
// 地址：http://127.0.0.1:4000/api/likes/check
router.get('/check', async (req, res) => {
    try{
        const { userList_id, comment_id } = req.query;
        if (!userList_id || !comment_id) {
            return res.status(400).json({
                 error: 'userList_id and comment_id 未传递' 
                });
        }
        const like = await LikesModel.getLikeByComment(userList_id, comment_id);
        res.status(200).json({
            code: 200,
            msg: '查询成功',
            data: like
        });
    }
    catch (error) {
        res.status(500).json({ 
            error: error.message 
        });
    }
});

// 查询用户点赞的所有评论
// 参数：userList_id
// 方式：GET
// 地址：http://127.0.0.1:4000/api/likes/user/:userList_id
router.get('/user/:userList_id', async (req, res) => {
    try {
        const { userList_id } = req.params;
        if (!userList_id) {
            return res.status(400).json({ error: 'userList_id 未传递' });
        }
        const likes = await LikesModel.getLikesByUser(userList_id);
        res.status(200).json(likes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 把图片路由挂在系统对象上
module.exports = router;
