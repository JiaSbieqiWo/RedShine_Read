// 导入db模块
const db = require('../common/db');

// 定义点赞类
class LikesModel {
    // 对评论点赞（用户表id，评论表id）
    static async addLike(userList_id, comment_id) {
        console.log('----addLike----', userList_id, comment_id);
        try {
            // 检查是否已经点赞
            const checkSql = `SELECT * FROM likes WHERE userList_id = '${userList_id}' AND comment_id = '${comment_id}'`;
            const checkResult = await db.query(checkSql);
            console.log('----是否已点赞，数据长度----', checkResult.length);
            if (checkResult.length > 0) {
                return {
                    code: 400,
                    message: '操作失败,用户已经对该评论点赞，不能重复点赞。',
                };
            }
            // 执行点赞操作
            console.log('执行点赞操作');
            const sql = `INSERT INTO likes (userList_id, comment_id) VALUES ('${userList_id}', '${comment_id}')`;
            const result = await db.query(sql);
            // 返回成功响应
            return {
                code: 200,
                message: '点赞成功',
                data: result,
            };
        } catch (err) {
            console.error('点赞失败:', err);
            return {
                code: 500,
                message: '服务器内部错误',
                details: err.message,
            };
        }
    }
    // 查询对应评论的点赞数
    static async getLikeCount(comment_id) {
        console.log('----getLikeCount----', comment_id);
        try {
            // 执行查询操作
            const sql = `SELECT COUNT(*) AS likeCount FROM likes WHERE comment_id = '${comment_id}'`;
            const result = await db.query(sql);
            console.log('查询点赞数结果：', result[0].likeCount);
            // 检查查询结果是否有效
            if (result && result.length > 0) {
                const likeCount = result[0].likeCount; // 获取点赞数
                return {
                    code: 200,
                    message: '查询成功',
                    data: likeCount, // 返回点赞数
                };
            } else {
                return {
                    code: 404,
                    message: '未找到相关点赞数据',
                    data: 0, // 如果没有点赞，返回 0
                };
            }
        } catch (err) {
            console.error('查询点赞数失败:', err);
            return {
                code: 500,
                message: '服务器内部错误',
                details: err.message,
            };
        }
    }
    // 对评论取消点赞
    static async deleteLike(userList_id, comment_id) {
        console.log('----deleteLike----', userList_id, comment_id);
        try {
            // 检查是否已经点赞
            const checkSql = `SELECT * FROM likes WHERE userList_id = '${userList_id}' AND comment_id = '${comment_id}'`;
            const checkResult = await db.query(checkSql);
            if (checkResult.length == 0) {
                return {
                    code: 400,
                    message: '操作失败',
                    details: '用户尚未对该评论点赞，无法取消点赞。',
                };
            }
            // 执行取消点赞操作
            const sql = `DELETE FROM likes WHERE userList_id = '${userList_id}' AND comment_id = '${comment_id}'`;
            const result = await db.query(sql);
            // 返回成功响应
            return {
                code: 200,
                message: '取消点赞成功',
                data: result,
            };
        } catch (err) {
            console.error('取消点赞失败:', err);
            return {
                code: 500,
                message: '服务器内部错误',
                details: err.message,
            };
        }
    }

    // 查询该评论是否被用户点赞
    static async getLikeByComment(userList_id, comment_id) {
        try {
            // 执行查询操作
            const sql = `SELECT * FROM likes WHERE userList_id = '${userList_id}' AND comment_id = '${comment_id}'`;
            const result = await db.query(sql);
            if (result.length == 0) {
                return {
                    code: 400,
                    message: '操作失败',
                    details: '用户尚未对该评论点赞，无法取消点赞。',
                };
            }
            else {
                // 返回成功响应
                return {
                    code: 200,
                    message: '查询成功',
                }
            }
        }
        catch (err) {
            console.error('查询失败:', err);
            return {
                code: 500,
                message: '服务器内部错误',
                details: err.message,
            };
        }
    }

    // 查询用户点赞的所有评论
    static async getLikesByUser(userList_id) {
        try {
            // 执行查询操作
            const sql = `SELECT * FROM likes WHERE userList_id = '${userList_id}'`;
            const result = await db.query(sql);
            // 返回成功响应
            return {
                code: 200,
                message: '查询成功',
                data: result,
            };
        } catch (err) {
            console.error('查询用户点赞失败:', err);
            return {
                code: 500,
                message: '服务器内部错误',
                details: err.message,
            };
        }
    }
}

// 导出点赞类
module.exports = LikesModel;