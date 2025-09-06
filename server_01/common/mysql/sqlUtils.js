// 导入 mysql 模块
const mysql = require('mysql');

// 创建一个公用方法来转义 SQL 输入
function escapeSqlInput(input) {
    return mysql.escape(input);
}

module.exports = {
    escapeSqlInput
};