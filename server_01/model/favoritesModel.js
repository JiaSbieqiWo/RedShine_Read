// 导入db模块
const db = require('../common/db');

// 定义收藏类
class FavoritesModel {
    // 增加收藏（用户表id，小说表id）
    static async addFavorite(userList_id, novel_id) {
        // 将参数转换为整数
        userList_id = Number(userList_id);
        novel_id = Number(novel_id);

        // 验证输入
        if (!Number.isInteger(userList_id) || !Number.isInteger(novel_id)) {
            return Promise.reject({ code: -1, msg: '无效输入：userList_id 和 novel_id 必须是整数' });
        }
        console.log('userList_id:', userList_id, 'novel_id:', novel_id);

        try {
            // 使用 INSERT IGNORE 忽略重复插入
            const sql = `INSERT IGNORE INTO favorites (userList_id, novel_id) VALUES (${userList_id}, ${novel_id})`;
            const result = await db.query(sql);

            // 检查插入结果
            if (result.affectedRows === 0) {
                return { code: 409, msg: '您已经收藏过该小说' };
            }

            return { code: 200, msg: '收藏成功', data: result };
        } catch (err) {
            console.error('添加收藏失败:', err.message);
            return Promise.reject({ code: -1, msg: '添加收藏失败', error: err.message });
        }
    }

    // 删除收藏
    static async deleteFavorite(userList_id, novel_id) {
        try {
            // 拼接参数
            const sql = `DELETE FROM favorites WHERE userList_id = ${userList_id} AND novel_id = ${novel_id}`;
            const result = await db.query(sql);
            console.log("删除收藏",result);
            
            // 检查删除结果
            if (result.affectedRows == 0) {
                return { code: 404, msg: '收藏记录不存在' };
            }
            return { code: 200, msg: '取消收藏成功', data: result };
        } catch (err) {
            console.error('删除收藏失败:', err);
            return Promise.reject({ code: -1, msg: '删除收藏失败', error: err.message });
        }
    }

    // 查询用户收藏的所有小说
    static async getFavoritesByUser(userList_id) {
        console.log('userList_id:', userList_id);
        try {
            // 拼接参数
            const sql = `SELECT * FROM favorites WHERE userList_id = ${userList_id}`;
            const result = await db.query(sql);
            // 检查查询结果
            console.log("查询结果", result);
            if (result.length === 0) {
                return { code: 404, msg: '没有收藏的小说', data: [] };
            }
            return { code: 200, msg: '查询成功', data: result };
        } catch (err) {
            console.error('查询失败:', err);
            return Promise.reject({ code: -1, msg: '查询失败', error: err.message });
        }
    }
}

// 导出收藏类
module.exports = FavoritesModel;