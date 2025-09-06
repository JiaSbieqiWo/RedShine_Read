// 导入db模块
const db = require('../common/db');

// 定义评论类
class CommentModel {
    // 评论表：commentList
    // 参数：userList_id, novel_id, chapterList_id, content，zan

    // 评论回复表：commentreplies
    // 参数：comment_id, userList_id, content

    // 增
    // 用户对小说的章节进行评论
    static async addComment(novel_id, chapterList_id, content, userList_id) {
        const sql = `INSERT INTO commentList (novel_id, chapterList_id, content, userList_id) VALUES ('${novel_id}', '${chapterList_id}', '${content}', '${userList_id}')`;
        try {
            const result = await db.query(sql);
            return { code: 200, msg: '评论成功', data: result };
        } catch (err) {
            console.error('评论失败:', err);
            return { code: -1, msg: '评论失败', error: err.message };
        }
    }
    // 用户对评论进行回复
    static async addCommentReply(comment_id, userList_id, content) {
        const sql = `INSERT INTO commentreplies (comment_id, userList_id, content) VALUES ('${comment_id}', '${userList_id}', '${content}')`;
        try {
            const result = await db.query(sql);
            return { code: 200, msg: '回复成功', data: result };
        } catch (err) {
            console.error('回复失败:', err);
            return { code: -1, msg: '回复失败', error: err.message };
        }
    }
    // 删   
    // 用户删除自己的评论
    static async deleteCommentById(comment_id, userList_id) {
        const sql = `DELETE FROM commentList WHERE id = '${comment_id}' AND userList_id = '${userList_id}'`;
        try {
            const result = await db.query(sql);
            if (result.affectedRows > 0) {
                return { code: 200, msg: '删除评论成功' };
            } else {
                return { code: -1, msg: '未找到评论或无权删除' };
            }
        } catch (err) {
            console.error('删除评论失败:', err);
            return { code: -1, msg: '删除评论失败', error: err.message };
        }
    }
    // 管理员删除用户评论
    static async adminDeleteCommentById(comment_id) {
        const sql = `DELETE FROM commentList WHERE id = '${comment_id}'`;
        try {
            const result = await db.query(sql);
            if (result.affectedRows > 0) {
                return { code: 200, msg: '删除评论成功' };
            } else {
                return { code: -1, msg: '未找到评论' };
            }
        } catch (err) {
            console.error('删除评论失败:', err);
            return { code: -1, msg: '删除评论失败', error: err.message };
        }
    }
    // 管理员删除用户回复评论
    static async adminDeleteCommentReplyById(comment_id) {
        console.log("管理员删除用户回复评论",comment_id);
        const sql = `DELETE FROM commentreplies WHERE comment_id = '${comment_id}'`;
        try {
            const result = await db.query(sql);
            if (result.affectedRows > 0) {
                return { code: 200, msg: '删除回复成功' };
            }
        }
        catch (err) {
            console.error('删除评论回复失败:', err);
            return { code: -1, msg: '删除评论回复失败', error: err.message };
        }
    }
    // 查
    // 用户查看自己的评论
    static async getUserComments(userList_id, page, pageSize) {
        console.log("用户查看自己的评论",userList_id, page, pageSize);
        
        const offset = (page - 1) * pageSize;
        const sql = `
            SELECT * FROM commentList 
            WHERE userList_id = '${userList_id}' 
            LIMIT ${pageSize} OFFSET ${offset}
        `;
        try {
            const result = await db.query(sql);
            console.log("获取评论成功",result);
            
            return { code: 200, msg: '获取评论成功', data: result };
        } catch (err) {
            console.error('获取评论失败:', err);
            return { code: -1, msg: '获取评论失败', error: err.message };
        }
    }
    // 查看某一章节的评论
    static async getCommentsByChapter(chapterList_id, page, pageSize) {
        if (!chapterList_id || !page || !pageSize) {
            return { code: -1, msg: '参数不能为空' };
        }
        const offset = (page - 1) * pageSize;
        const sql = `
            SELECT * FROM commentList 
            WHERE chapterList_id = '${chapterList_id}' 
            ORDER BY createAt DESC
            LIMIT ${pageSize} OFFSET ${offset}
        `;
        try {
            const result = await db.query(sql);
            return { code: 200, msg: '获取评论成功', data: result };
        } catch (err) {
            console.error('获取评论失败:', err);
            return { code: -1, msg: '获取评论失败', error: err.message };
        }
    }
    // 管理员查看所有用户的评论
    static async getAllComments(page, pageSize) {
        const offset = (page - 1) * pageSize;
        const sql = `
            SELECT * FROM commentList 
            LIMIT ${pageSize} OFFSET ${offset}
        `;
        try {
            const result = await db.query(sql);
            console.log("----获取评论成功----",result);
            
            return { code: 200, msg: '获取评论成功', data: result };
        } catch (err) {
            console.error('获取评论失败:', err);
            return { code: -1, msg: '获取评论失败', error: err.message };
        }
    }
    // 管理员查看所有用户的回复评论
    static async getAllCommentReplies(page, pageSize) {
        const offset = (page - 1) * pageSize;
        const sql = `
            SELECT * FROM commentreplies 
            LIMIT ${pageSize} OFFSET ${offset}
        `;
        try {
            const result = await db.query(sql);
            return { code: 200, msg: '获取评论回复成功', data: result };
        } catch (err) {
}
    }
    // 查询对应评论id的评论回复
    static async getCommentReplies(comment_id) {
        const sql = `SELECT * FROM commentreplies WHERE comment_id = '${comment_id}'`;
        try {
            const result = await db.query(sql);
            return { code: 200, msg: '获取评论回复成功', data: result };
        } catch (err) {
            console.error('获取评论回复失败:', err);
            return { code: -1, msg: '获取评论回复失败', error: err.message };
        }
    }

    // 改
    // 修改评论
    static async adminUpdateComment(comment_id, newContent) {
        const sql = `UPDATE commentList SET content = '${newContent}' WHERE id = '${comment_id}'`;
        try {
            const result = await db.query(sql);
            if (result.affectedRows > 0) {
                return { code: 200, msg: '修改评论成功' };
            } else {
                return { code: -1, msg: '未找到评论' };
            }
        } catch (err) {
            console.error('修改评论失败:', err);
            return { code: -1, msg: '修改评论失败', error: err.message };
        }
    }

    // 获取对应小说的评论
    static async getCommentsByNovel(novel_id, page, pageSize) {
        if (!novel_id || !page || !pageSize) {
            return { code: -1, msg: '参数不能为空' };
        }
        const offset = (page - 1) * pageSize;
        const sql = `
            SELECT c.id, c.userList_id, c.novel_id, c.chapterList_id, c.content, c.createAt
            FROM commentList c
            WHERE c.novel_id = '${novel_id}'
            ORDER BY c.createAt DESC
            LIMIT ${pageSize} OFFSET ${offset}
        `;
        try {
            const result = await db.query(sql);
            console.log("-----数据库获取评论成功-----",result);
            
            return { code: 200, msg: '获取评论成功', data: result };
        } catch (err) {
            console.error('获取评论失败:', err);
            return { code: -1, msg: '获取评论失败', error: err.message };
        }
    }
}

// 导出评论类
module.exports = CommentModel;