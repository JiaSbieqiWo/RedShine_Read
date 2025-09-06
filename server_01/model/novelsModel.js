const db = require('../common/db'); // 数据库模块

class NovelsModel {

    // 小说相关
    // 创建小说
    static createNovel(title, author_id, summary, novel_img, gender, category) {
        console.log('创建小说参数:', { title, author_id, summary, novel_img, gender, category });

        // 参数校验
        if (!title || !author_id || !summary || !novel_img || !gender || !category) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        // 校验 title 长度
        if (title.length > 100) {
            return Promise.reject({ code: -1, msg: '标题长度不能超过100字符' });
        }

        // 校验 novel_img 长度
        if (novel_img.length > 255) {
            return Promise.reject({ code: -1, msg: '图片URL长度不能超过255字符' });
        }

        // 校验 gender 和 category
        const validGenders = ['男频', '女频'];
        const validCategories = {
            '男频': ['玄幻', '奇幻', '武侠', '魔幻', '都市', '游戏', '科幻', '悬疑', '仙侠', '现实', '历史', '体育', '诸天无限', '其他'],
            '女频': ['古代言情', '现代言情', '玄幻言情', '仙侠奇缘', '浪漫青春', '游戏竞技', '其他']
        };
        if (!validGenders.includes(gender)) {
            return Promise.reject({ code: -1, msg: '性别分类无效' });
        }
        if (!validCategories[gender].includes(category)) {
            return Promise.reject({ code: -1, msg: '分类无效' });
        }
        console.log("经过参数效验");

        return new Promise((resolve, reject) => {
            // 验证id
            db.query(`SELECT id FROM userList WHERE id = '${author_id}'`)
                .then(rows => {
                    if (rows.length === 0) {
                        return Promise.reject({ code: -1, msg: '该作者不存在' });
                    }
                    else {
                        console.log("验证id成功");
                        db.query(`INSERT INTO novels (title, author_id, summary, novel_img, gender, category) 
                                  VALUES ('${title}', '${author_id}', '${summary}', '${novel_img}', '${gender}', '${category}')`)
                            .then(rows => {
                                resolve({ code: 200, msg: '创建小说成功' });
                            })
                            .catch(err => {
                                console.error('创建小说失败:', err);
                                reject({ code: -1, msg: '创建小说失败', error: err.message });
                            })
                    }
                })

        });

    };
    // 作者查看自己小说列表
    static getNovelsByAuthor(author_id, page, pageSize) {
        if (!author_id || !page || !pageSize) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`SELECT id, title, author_id, summary, novel_img, likes_count, createAt, status, gender, category, overall_rank, category_rank 
                      FROM novels 
                      WHERE author_id = '${author_id}' 
                      LIMIT ${pageSize} OFFSET ${offset}`)
                .then(novels => {
                    db.query(`SELECT COUNT(*) AS total FROM novels WHERE author_id = '${author_id}'`)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取小说列表成功',
                                data: novels,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取小说列表失败:', err);
                    reject({ code: -1, msg: '获取小说列表失败', error: err.message });
                });
        });
    };
    // 作者查看小说信息（通过小说的id
    static getNovelById(id) {
        // 参数校验
        if (!id) {
            return Promise.reject({ code: -1, msg: '小说ID不能为空' });
        }

        return new Promise((resolve, reject) => {
            // 查询小说信息
            db.query(`SELECT id, title, author_id, summary, novel_img, likes_count, createAt, status, gender, category, overall_rank, category_rank 
                      FROM novels 
                      WHERE id = '${id}'`)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({ code: 404, msg: '小说不存在' });
                    } else {
                        resolve({ code: 200, msg: '获取小说信息成功', data: rows[0] });
                    }
                })
                .catch(err => {
                    console.error('查询小说信息失败:', err);
                    reject({ code: -1, msg: '查询小说信息失败', error: err.message });
                });
        });
    }
    // 作者编辑小说信息
    static updateNovelByAuthor(id, author_id, title, summary, novel_img) {
        console.log("传入后端的数据：", id, author_id, title, summary, novel_img);

        // 参数校验
        if (!id || !author_id || !title || !summary || !novel_img) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            // 修正 SQL 拼接错误
            const sql = `
                UPDATE novels 
                SET title = '${title}', summary = '${summary}', novel_img = '${novel_img}' 
                WHERE id = '${id}' AND author_id = '${author_id}'
            `;

            db.query(sql)
                .then(result => {
                    if (result.affectedRows === 0) {
                        resolve({ code: 404, msg: '小说不存在或无权限编辑' });
                    } else {
                        resolve({ code: 200, msg: '更新小说信息成功' });
                    }
                })
                .catch(err => {
                    console.error('更新小说信息失败:', err);
                    reject({ code: -1, msg: '更新小说信息失败', error: err.message });
                });
        });
    }
    // 作者删除小说
    static deleteNovelByAuthor(id, author_id) {
        if (!id || !author_id) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            db.query(`DELETE FROM novels WHERE id = '${id}' AND author_id = '${author_id}'`)
                .then(result => {
                    if (result.affectedRows === 0) {
                        resolve({ code: 404, msg: '小说不存在或无权限删除' });
                    } else {
                        resolve({ code: 200, msg: '删除小说成功' });
                    }
                })
                .catch(err => {
                    console.error('删除小说失败:', err);
                    reject({ code: -1, msg: '删除小说失败', error: err.message });
                });
        });
    };
    // 管理员查看所有小说列表(顺序按id)
    static getNovelsByAdmin(page, pageSize) {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`SELECT id, title, author_id, summary, novel_img, likes_count, createAt, status, gender, category, overall_rank, category_rank FROM novels ORDER BY id  LIMIT ${pageSize} OFFSET ${offset}`)
                .then(novels => {
                    db.query('SELECT COUNT(*) AS total FROM novels')
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取小说列表成功',
                                data: novels,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取小说列表失败:', err);
                    reject({ code: -1, msg: '获取小说列表失败', error: err.message });
                });
        });
    }
    // 管理员更改新发布小说审核状态(等待中、通过、拒绝)
    static updateNovelStatusByAdmin(id, status) {
        if (!id || !status) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            db.query(`UPDATE novels 
                      SET status = '${status}' 
                      WHERE id = '${id}'`)
                .then(result => {
                    if (result.affectedRows === 0) {
                        resolve({ code: 404, msg: '小说不存在' });
                    } else {
                        resolve({ code: 200, msg: '更新小说审核状态成功' });
                    }
                })
                .catch(err => {
                    console.error('更新小说审核状态失败:', err);
                    reject({ code: -1, msg: '更新小说审核状态失败', error: err.message });
                });
        });
    }

    // 章节相关
    // 获取小说章节列表（通过小说ID）
    static getChaptersByNovelId(novel_id, page, pageSize) {
        if (!novel_id) {
            return Promise.reject({ code: -1, msg: '小说ID不能为空' });
        }

        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT id, novel_id, title, likes_count, createAt, status 
            FROM chapterList 
            WHERE novel_id = '${novel_id}' 
            ORDER BY createAt DESC 
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(chapters => {
                    db.query(`SELECT COUNT(*) AS total FROM chapterList WHERE novel_id = '${novel_id}'`)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取章节列表成功',
                                data: chapters,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取章节列表失败:', err);
                    reject({ code: -1, msg: '获取章节列表失败', error: err.message });
                });
        });
    }

    // 获取章节列表（通过作者id）
    static getChaptersByAuthorId(author_id, page, pageSize) {
        console.log('author_id:', author_id);
        console.log('page:', page);
        console.log('pageSize:', pageSize);
        if (!author_id) {
            return Promise.reject({ code: -1, msg: '作者ID不能为空' });
        }
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT c.id, c.novel_id, c.title AS chapter_title, c.likes_count, c.createAt, c.status 
            FROM chapterList c
            JOIN novels n ON c.novel_id = n.id
            WHERE n.author_id = '${author_id}'
            ORDER BY c.createAt DESC 
            LIMIT ${pageSize} OFFSET ${offset}`
            )
                .then(chapters => {
                    db.query(`
                    SELECT COUNT(*) AS total 
                    FROM chapterList c
                    JOIN novels n ON c.novel_id = n.id
                    WHERE n.author_id = '${author_id}'
                `)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取章节列表成功',
                                data: chapters,
                            })
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取章节列表失败:', err);
                });
        });
    }
    // 获取章节名字（通过id）
    static getChapterNameById (id){
        return new Promise((resolve, reject) => {
            db.query(`SELECT title FROM chapterList WHERE id = '${id}'`)
                .then(result => {
                    if (result.length > 0) {
                        resolve({ code: 200, msg: '获取章节名称成功', data: result[0].title });
                    } else {
                        resolve({ code: 404, msg: '章节不存在' });
                    }
                })
        })
    }
    // 获取小说章节列表（通过书名）
    static getChaptersByTitle(title, page = 1, pageSize = 10) {
        if (!title) {
            return Promise.reject({ code: -1, msg: '书名不能为空' });
        }

        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT c.id, c.novel_id, c.title AS chapter_title, c.likes_count, c.createAt, c.status 
            FROM chapterList c
            JOIN novels n ON c.novel_id = n.id
            WHERE n.title = '${title}'
            ORDER BY c.createAt DESC 
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(chapters => {
                    db.query(`
                    SELECT COUNT(*) AS total 
                    FROM chapterList c
                    JOIN novels n ON c.novel_id = n.id
                    WHERE n.title = '${title}'
                `)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取章节列表成功',
                                data: chapters,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取章节列表失败:', err);
                    reject({ code: -1, msg: '获取章节列表失败', error: err.message });
                });
        });
    }

    // 作者编辑小说章节
    static updateChapter(id, novel_id, title, content, author_id) {
        if (!id || !novel_id || !title || !content || !author_id) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            // 验证章节是否存在且属于该作者
            db.query(`
            SELECT c.id 
            FROM chapterList c
            JOIN novels n ON c.novel_id = n.id
            WHERE c.id = '${id}' AND n.author_id = '${author_id}'
        `)
                .then(rows => {
                    if (rows.length === 0) {
                        return Promise.reject({ code: 404, msg: '章节不存在或无权限操作' });
                    }

                    // 更新章节数据
                    db.query(`
                    UPDATE chapterList 
                    SET title = '${title}', content = '${content}' 
                    WHERE id = '${id}'
                `)
                        .then(result => {
                            if (result.affectedRows === 0) {
                                resolve({ code: 404, msg: '章节不存在或无权限编辑' });
                            } else {
                                resolve({ code: 200, msg: '更新章节成功' });
                            }
                        })
                        .catch(err => {
                            console.error('更新章节失败:', err);
                            reject({ code: -1, msg: '更新章节失败', error: err.message });
                        });
                })
                .catch(err => {
                    console.error('验证章节失败:', err);
                    reject({ code: -1, msg: '验证章节失败', error: err.message });
                });
        });
    }
    // 查看某一章节
    static getChapterById(id) {
        if (!id) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM chapterList WHERE id = '${id}'`;
            db.query(sql)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({ code: 405, msg: '章节不存在' });
                    } else {
                        resolve({ code: 200, msg: '获取章节成功', data: rows });
                    }
                })
                .catch(err => {
                    console.error('获取章节失败:', err);
                    reject({ code: -1, msg: '获取章节失败', error: err.message });
                });
        });
    }
    // 作者新增小说章节
    static addChapter(novel_id, title, content, author_id) {
        if (!novel_id || !title || !content || !author_id) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            // 验证小说是否存在且属于该作者
            db.query(`SELECT id FROM novels WHERE id = '${novel_id}' AND author_id = '${author_id}'`)
                .then(rows => {
                    if (rows.length === 0) {
                        return Promise.reject({ code: 404, msg: '小说不存在或无权限操作' });
                    }

                    // 插入章节数据
                    db.query(`
                    INSERT INTO chapterList (novel_id, title, content) 
                    VALUES ('${novel_id}', '${title}', '${content}')
                `)
                        .then(result => {
                            resolve({ code: 200, msg: '新增章节成功', data: { id: result.insertId } });
                        })
                        .catch(err => {
                            console.error('新增章节失败:', err);
                            reject({ code: -1, msg: '新增章节失败', error: err.message });
                        });
                })
                .catch(err => {
                    console.error('验证小说失败:', err);
                    reject({ code: -1, msg: '验证小说失败', error: err.message });
                });
        });
    }
    // 作者删除某小说对应的某一章
    static deleteChapter(id, author_id) {
        // 参数校验
        if (!id || !author_id) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            // 验证章节是否存在且属于该作者
            db.query(`
                SELECT c.id 
                FROM chapterList c
                JOIN novels n ON c.novel_id = n.id
                WHERE c.id = '${id}' AND n.author_id = '${author_id}'
            `)
                .then(rows => {
                    if (rows.length === 0) {
                        return Promise.reject({ code: 404, msg: '章节不存在或无权限操作' });
                    }

                    // 删除章节
                    db.query(`DELETE FROM chapterList WHERE id = '${id}'`)
                        .then(result => {
                            if (result.affectedRows === 0) {
                                resolve({ code: 404, msg: '章节不存在或无权限删除' });
                            } else {
                                resolve({ code: 200, msg: '删除章节成功' });
                            }
                        })
                        .catch(err => {
                            console.error('删除章节失败:', err);
                            reject({ code: -1, msg: '删除章节失败', error: err.message });
                        });
                })
                .catch(err => {
                    console.error('验证章节失败:', err);
                    reject({ code: -1, msg: '验证章节失败', error: err.message });
                });
        });
    }
    // 查看系统公告
    static getNotice() {
        return new Promise((resolve, reject) => {
            db.query(`
        SELECT id, content, createAt 
        FROM announcement 
        ORDER BY createAt DESC 
        LIMIT 1
    `)
                .then(announcement => {
                    resolve({
                        code: 200,
                        msg: '获取公告成功',
                        data: announcement,
                    });
                })
                .catch(err => {
                    console.error('获取公告失败:', err);
                    reject({ code: -1, msg: '获取公告失败', error: err.message });
                });
        })
    }

    // 统计小说所有章节的总字数
    static getTotalWordsByNovelId(novel_id) {
        if (!novel_id) {
            return Promise.reject({ code: -1, msg: '小说ID不能为空' });
        }

        return new Promise((resolve, reject) => {
            db.query(`
            SELECT content 
            FROM chapterList 
            WHERE novel_id = '${novel_id}'
        `)
                .then(chapters => {
                    // 计算总字数
                    const totalWords = chapters.reduce((total, chapter) => {
                        return total + (chapter.content ? chapter.content.length : 0);
                    }, 0);

                    resolve({ code: 200, msg: '获取总字数成功', data: totalWords });
                })
                .catch(err => {
                    console.error('获取章节内容失败:', err);
                    reject({ code: -1, msg: '获取章节内容失败', error: err.message });
                });
        });
    }

    // 查看某一章节的内容
    static getChapterContentById(id) {
        if (!id) {
            return Promise.reject({ code: -1, msg: '章节ID不能为空' });
        }

        return new Promise((resolve, reject) => {
            const sql = `SELECT content FROM chapterList WHERE id = '${id}'`;
            db.query(sql)
                .then(rows => {
                    if (rows.length === 0) {
                        resolve({ code: 404, msg: '章节不存在' });
                    } else {
                        resolve({ code: 200, msg: '获取章节内容成功', data: rows[0].content });
                    }
                })
                .catch(err => {
                    console.error('获取章节内容失败:', err);
                    reject({ code: -1, msg: '获取章节内容失败', error: err.message });
                });
        });
    }

    // 审核
    // 管理员按时间查看所有小说
    static getAllNovelsByTime(page, pageSize) {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT id, title, author_id, likes_count, createAt, status 
            FROM novels 
            ORDER BY createAt DESC 
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(novels => {
                    db.query(`SELECT COUNT(*) AS total FROM novels`)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取小说列表成功',
                                data: novels,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                })
                .catch(err => {
                    console.error('获取小说列表失败:', err);
                    reject({ code: -1, msg: '获取小说列表失败', error: err.message });
                });
        })
    }
    // 管理员按时间查看所有章节
    static getAllChaptersByTime(page, pageSize) {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT id, novel_id, title, likes_count, createAt, status 
            FROM chapterList 
            ORDER BY createAt DESC 
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(chapters => {
                    db.query(`SELECT COUNT(*) AS total FROM chapterList`)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取章节列表成功',
                                data: chapters,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取章节列表失败:', err);
                    reject({ code: -1, msg: '获取章节列表失败', error: err.message });
                });
        });
    }
    // 管理员更改小说章节审核状态
    static updateChapterStatus(id, status) {
        if (!id || !status) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            db.query(`
            UPDATE chapterList 
            SET status = '${status}' 
            WHERE id = '${id}'
        `)
                .then(result => {
                    if (result.affectedRows === 0) {
                        resolve({ code: 404, msg: '章节不存在' });
                    } else {
                        resolve({ code: 200, msg: '更新章节审核状态成功' });
                    }
                })
                .catch(err => {
                    console.error('更新章节审核状态失败:', err);
                    reject({ code: -1, msg: '更新章节审核状态失败', error: err.message });
                });
        });
    }
    // 管理员修改小说的审核状态
    static updateNovelStatus(id, status) {
        if (!id || !status) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }
        return new Promise((resolve, reject) => {
            db.query(`
            UPDATE novels 
            SET status = '${status}' 
            WHERE id = '${id}'
        `)
                .then(result => {
                    if (result.affectedRows === 0) {
                        resolve({ code: 404, msg: '小说不存在' });
                    } else {
                        resolve({ code: 200, msg: '更新小说审核状态成功' });
                    }
                });
        });
    }

    // 管理员发布公告
    static addNotice(content, userList_id) {
        if (!content || !userList_id) {
            return Promise.reject({ code: -1, msg: '内容和用户ID不能为空' });
        }
        return new Promise((resolve, reject) => {
            // 直接拼接 SQL 字符串
            const sql = `INSERT INTO announcement (content, userList_id) VALUES ('${content}', '${userList_id}')`;
            db.query(sql)
                .then(result => {
                    resolve({ code: 200, msg: '发布公告成功' });
                })
                .catch(err => {
                    console.error('发布公告失败:', err);
                    reject({ code: -1, msg: '发布公告失败', error: err.message });
                });
        });
    }


    // 读者操作
    // 获取小说排行（按人气）
    static getNovelsByPopularity(page, pageSize) {
        if (!page || !pageSize) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT id, title, author_id, summary, novel_img, likes_count, createAt, status, gender, category, overall_rank, category_rank 
            FROM novels 
            ORDER BY likes_count DESC 
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(novels => {
                    db.query('SELECT COUNT(*) AS total FROM novels')
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取小说排行成功',
                                data: novels,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取小说排行失败:', err);
                    reject({ code: -1, msg: '获取小说排行失败', error: err.message });
                });
        });
    }
    // 获取小说详情列表（通过分类）
    static getNovelsByCategory(category, page, pageSize) {
        if (!category || !page || !pageSize) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT id, title, author_id, summary, novel_img, likes_count, createAt, status, gender, category, overall_rank, category_rank 
            FROM novels 
            WHERE category = '${category}' 
            ORDER BY id 
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(novels => {
                    db.query(`SELECT COUNT(*) AS total FROM novels WHERE category = '${category}'`)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取小说列表成功',
                                data: novels,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取小说列表失败:', err);
                    reject({ code: -1, msg: '获取小说列表失败', error: err.message });
                });
        });
    }

    // 通过书名模糊搜索小说列表
    static getNovelsByTitleKeyword(keyword, page, pageSize) {
        if (!keyword || !page || !pageSize) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT id, title, author_id, summary, novel_img, likes_count, createAt, status, gender, category, overall_rank, category_rank 
            FROM novels 
            WHERE title LIKE '%${keyword}%' 
            ORDER BY id 
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(novels => {
                    db.query(`SELECT COUNT(*) AS total FROM novels WHERE title LIKE '%${keyword}%'`)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取小说列表成功',
                                data: novels,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取小说列表失败:', err);
                    reject({ code: -1, msg: '获取小说列表失败', error: err.message });
                });
        });
    }

    // 获取最近更新的小说章节
    static getRecentUpdatedNovels(page, pageSize) {
        if (!page || !pageSize) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT c.id, c.novel_id, c.title AS chapter_title, c.likes_count, c.createAt, c.status, n.title AS novel_title
            FROM chapterList c
            JOIN novels n ON c.novel_id = n.id
            ORDER BY c.createAt DESC
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(chapters => {
                    db.query(`
                    SELECT COUNT(*) AS total
                    FROM chapterList c
                    JOIN novels n ON c.novel_id = n.id
                `)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取最近更新的小说章节成功',
                                data: chapters,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取最近更新的小说章节失败:', err);
                    reject({ code: -1, msg: '获取最近更新的小说章节失败', error: err.message });
                });
        });
    }
    // 获取最新通过审核的小说（获取最新发布小说）
    static getLatestPublishedNovels(page, pageSize) {
        if (!page || !pageSize) {
            return Promise.reject({ code: -1, msg: '参数不能为空' });
        }

        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            db.query(`
            SELECT id, title, author_id, summary, novel_img, likes_count, createAt, status, gender, category, overall_rank, category_rank
            FROM novels
            WHERE status = '通过'
            ORDER BY createAt DESC
            LIMIT ${pageSize} OFFSET ${offset}
        `)
                .then(novels => {
                    db.query(`
                    SELECT COUNT(*) AS total
                    FROM novels
                    WHERE status = '通过'
                `)
                        .then(totalResult => {
                            resolve({
                                code: 200,
                                msg: '获取最新通过审核的小说成功',
                                data: novels,
                                total: totalResult[0].total,
                                page: parseInt(page),
                                pageSize: parseInt(pageSize),
                            });
                        })
                        .catch(countErr => {
                            console.error('查询总记录数失败:', countErr);
                            reject({ code: -1, msg: '查询总记录数失败', error: countErr.message });
                        });
                })
                .catch(err => {
                    console.error('获取最新通过审核的小说失败:', err);
                    reject({ code: -1, msg: '获取最新通过审核的小说失败', error: err.message });
                });
        });
    }
    // 增加小说人气值
    static increasePopularity1(novelId) {
        if (!novelId) {
            return Promise.reject({ code: -1, msg: '小说ID不能为空' });
        }
        return new Promise((resolve, reject) => {
            db.query(`UPDATE novels SET likes_count = likes_count + 10 WHERE id = '${novelId}'`)
                .then(result => {
                    if (result.affectedRows === 0) {
                        resolve({ code: 404, msg: '小说不存在' });
                    } else {
                        resolve({ code: 200, msg: '增加小说人气值成功' });
                    }
                })
                .catch(err => {
                    console.error('增加小说人气值失败:', err);
                    reject({ code: -1, msg: '增加小说人气值失败', error: err.message });
                });
        });
    }
    // 增加章节人气值
    static increasePopularity2(chapterId) {
        if (!chapterId) {
            return Promise.reject({ code: -1, msg: '章节ID不能为空' });
        }
        return new Promise((resolve, reject) => {
            db.query(`UPDATE chapterList SET likes_count = likes_count + 10 WHERE id = '${chapterId}'`)
                .then(result => {
                    if (result.affectedRows === 0) {
                        resolve({ code: 404, msg: '章节不存在' });
                    }
                    else {
                        resolve({ code: 200, msg: '增加章节人气值成功' });
                    }
                })
                .catch(err => {
                    console.error('增加章节人气值失败:', err);
                    reject({ code: -1, msg: '增加章节人气值失败', error: err.message });
                });
        });
    }

}

module.exports = NovelsModel;