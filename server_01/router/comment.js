const router = require('express').Router();
const CommentModel = require('../model/commentModel');
// 导入jwt模块 （jsonwebtoken）
const Jwt = require('../common/token/jwt');
// 导入db模块
const db = require('../common/db');

// 用户对章节添加评论
// 地址： /api/comment/add
// 方式： POST
// 参数： novel_id, chapterList_id, content, userList_id, token
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/add
router.post('/add', async (req, res) => {
    try {
        const { novel_id, chapterList_id, content, userList_id, token } = req.body;
        // 检查所有必需的参数是否存在
        if (!novel_id || !chapterList_id || !content || !userList_id) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: novel_id, chapterList_id, content, userList_id'
            });
        }
        // 验证用户身份
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();

        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg
            });
        }
        // 调用模型方法添加评论
        const result = await CommentModel.addComment(novel_id, chapterList_id, content, userList_id);
        // 返回成功响应
        res.status(200).json({
            code: 200,
            msg: '评论添加成功',
            result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('添加评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 用户对评论进行回复
// 地址： /api/comment/addReply
// 方式： POST
// 参数： comment_id, userList_id, content, token
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/addReply
router.post('/addReply', async (req, res) => {
    try {
        const { comment_id, userList_id, content, token } = req.body;
        console.log("------用户对评论进行回复,测试参数------",comment_id, userList_id, content, token);
        
        // 检查所有必需的参数是否存在
        if (!comment_id || !userList_id || !content || !token) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: comment_id, userList_id, content, token'
            });
        }
        // 验证用户身份
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();
        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg
            });
        }
        console.log("------用户对评论进行回复,验证用户身份------",user);
        
        // 调用模型方法添加回复
        const result = await CommentModel.addCommentReply(comment_id, userList_id, content);
        console.log("------评论添加成功------",result);
        // 返回成功响应
        res.status(200).json({
            code: 200,
            msg: '回复添加成功',
            result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('添加回复失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 用户删除自己的评论
// 地址： /api/comment/deletecomment
// 方式： POST
// 参数： comment_id, token
// 响应数据格式： json格式
// 地址: http://localhost:4000/api/comment/deletecomment
router.post('/deletecomment', async (req, res) => {
    try {
        const { comment_id, token } = req.body;
        console.log("删除自己的评论",comment_id, token);
        // 检查所有必需的参数是否存在
        if (!comment_id || !token) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: comment_id, token'
            });
        }
        // 验证用户身份
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();

        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg
            });
        }
        // 调用模型方法删除评论
        const result = await CommentModel.deleteCommentById(comment_id, user.data);

        // 返回成功响应
        res.status(200).json({
            code: 200,
            msg: '评论删除成功',
            result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('删除评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 管理员删除用户评论
// 地址： /api/comment/adminDelete
// 方式： POST
// 参数： comment_id
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/adminDelete
router.post('/adminDelete', async (req, res) => {
    try {
        const { comment_id} = req.body;
        // 检查所有必需的参数是否存在
        if (!comment_id ) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: comment_id'
            });
        }
        const result = await CommentModel.adminDeleteCommentById(comment_id);
        res.status(200).json({
            code: 200,
            msg: '评论删除成功',
            result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('管理员删除评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});
// 管理员删除用户回复评论
// 地址： /api/comment/adminDeleteReply
// 方式： POST
// 参数： comment_id
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/adminDeleteReply
router.post('/adminDeleteReply', async (req, res) => {
    try {
        const { comment_id } = req.body;
        // 检查所有必需的参数是否存在
        if (!comment_id) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: comment_id'
            });
        }
        const result = await CommentModel.adminDeleteCommentReplyById(comment_id);
        res.status(200).json({
            code: 200,
            msg: '评论删除成功',
            result
        });
    }
    catch (error) {
        // 捕获异常并返回错误响应
        console.error('管理员删除回复评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }

})
// 用户查看自己的评论
// 地址： /api/comment/userComments
// 方式： POST
// 参数： token, page, pageSize
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/userComments
router.post('/userComments', async (req, res) => {
    try {
        const { token, page, pageSize } = req.body;
        // 检查所有必需的参数是否存在
        if (!token || !page || !pageSize) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: token, page, pageSize'
            });
        }
        // 验证用户身份
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();
        if (user.code !== 200) {
            return res.status(user.code).json({
                code: user.code,
                msg: user.msg,
            });
        }
        console.log("用户身份",user);
        
        // 调用模型方法获取用户评论
        const result = await CommentModel.getUserComments(user.data, page, pageSize);

        // 返回成功响应
        res.status(200).json({
            code: 200,
            msg: '获取用户评论成功',
            data:result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('获取用户评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 查看某一章节的评论
// 地址： /api/comment/chapterComments
// 方式： GET
// 参数： chapter_id, page, pageSize
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/chapterComments
router.get('/chapterComments', async (req, res) => {
    try {
        const { chapter_id, page, pageSize } = req.query;
        console.log(chapter_id, page, pageSize);
        // 检查所有必需的参数是否存在
        if (!chapter_id || !page || !pageSize) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: chapter_id, page, pageSize'
            });
        }
        // 调用模型方法获取某一章节的评论
        const result = await CommentModel.getCommentsByChapter(chapter_id, parseInt(page), parseInt(pageSize));

        res.status(200).json({
            code: result.code,
            msg: result.msg,
            data: result.data
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('获取章节评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 管理员查看所有用户的评论
// 地址： /api/comment/allComments
// 方式： POST
// 参数： page, pageSize
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/allComments
router.post('/allComments', async (req, res) => {
    try {
        const {  page, pageSize } = req.body;
        // 检查所有必需的参数是否存在
        if (!page || !pageSize) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: token, page, pageSize'
            });
        }
        // 调用模型方法获取所有评论
        const result = await CommentModel.getAllComments(page, pageSize);
        // 返回成功响应
        res.status(200).json({
            code: 200,
            msg: '获取所有评论成功',
            result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('获取所有评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 管理员查看所有用户的回复评论
// 地址： /api/comment/allReplies
// 方式： POST
// 参数： page, pageSize
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/allReplies
router.post('/allReplies', async (req, res) => {
    try {
        const { page, pageSize } = req.body;
        // 检查所有必需的参数是否存在
        if (!page || !pageSize) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: page, pageSize'
            });
        }

        const result = await CommentModel.getAllCommentReplies(page, pageSize);
        res.status(200).json({
            code: 200,
            msg: '获取所有回复评论成功',
            result
        });
    } catch (error) {
        console.error('获取所有回复评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 管理员修改评论
// 地址： /api/comment/adminUpdate
// 方式： POST
// 参数： comment_id, newContent, token
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/adminUpdate
router.post('/adminUpdate', async (req, res) => {
    try {
        const { comment_id, newContent, token } = req.body;

        // 检查所有必需的参数是否存在
        if (!comment_id || !newContent || !token) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: comment_id, newContent, token'
            });
        }

        // 验证管理员身份
        const jwtInstance = new Jwt(token);
        const user = jwtInstance.verifyToken();

        if (user.code !== 200 || user.data.role !== '管理员') {
            return res.status(403).json({
                code: 403,
                msg: '权限不足，只有管理员可以修改评论'
            });
        }

        // 调用模型方法修改评论
        const result = await CommentModel.adminUpdateComment(comment_id, newContent);

        // 返回成功响应
        res.status(200).json({
            code: 200,
            msg: '评论修改成功',
            result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('修改评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 查看作品的评论
// 地址： /api/comment/authorComments
// 方式： GET
// 参数： novel_id, page, pageSize
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/authorComments
router.get('/authorComments', async (req, res) => {
    try {
        const { novel_id, page, pageSize } = req.query;
        console.log("查看作品的评论",novel_id, page, pageSize);
        // 检查所有必需的参数是否存在
        if (!novel_id ||  !page || !pageSize) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: novel_id, token, page, pageSize'
            });
        }
        // 调用模型方法获取作者作品的评论
        const result = await CommentModel.getCommentsByNovel(novel_id, page, pageSize);
        console.log("--------获取作者作品的评论--------",result);
        
        // 返回成功响应
        res.status(200).json({
            code: result.code,
            msg: result.msg,
            data: result.data
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('获取作者作品的评论失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 查询对应评论id的评论回复
// 地址： /api/comment/commentReplies
// 方式： GET
// 参数： comment_id
// 响应数据格式： json格式
// 地址： http://localhost:4000/api/comment/commentReplies
router.get('/commentReplies', async (req, res) => {
    try {
        const { comment_id } = req.query;
        // 检查必需的参数是否存在
        if (!comment_id) {
            return res.status(400).json({
                code: -1,
                msg: '缺少参数: comment_id'
            });
        }
        // 调用模型方法获取评论回复
        const result = await CommentModel.getCommentReplies(comment_id);
        console.log("--------查询对应评论id的评论回复--------",result);
        // 返回成功响应
        res.status(200).json({
            code: 200,
            msg: '获取评论回复成功',
            data: result
        });
    } catch (error) {
        // 捕获异常并返回错误响应
        console.error('获取评论回复失败:', error);
        res.status(500).json({
            code: -1,
            msg: '服务器内部错误',
            error: error.message
        });
    }
});

// 导出评论路由
module.exports = router;