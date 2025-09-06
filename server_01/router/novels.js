const router = require('express').Router();
const NovelsModel = require('../model/novelsModel');
const Jwt = require('../common/token/jwt'); // JWT 模块
const db = require('../common/db'); // 数据库模块

// 验证用户是否为作者
const verifyAuthor = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ code: 401, msg: '未提供 token' });
  }

  try {
    const jwtInstance = new Jwt(token);
    const user = jwtInstance.verifyToken();
    if (user.code !== 200) {
      return res.status(401).json({ code: 401, msg: 'token 无效' });
    }
    const userInfo = await db.query(`SELECT role FROM userList WHERE id = ${user.data}`);
    if (userInfo.length === 0 || userInfo[0].role !== '作者') {
      return res.status(403).json({ code: 403, msg: '您不是作者，无权操作' });
    }

    req.user = user.data;
    next();
  } catch (err) {
    console.error('验证用户失败:', err);
    res.status(500).json({ code: -1, msg: '验证用户失败', error: err.message });
  }
};

// 验证用户是否为管理员
const verifyAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ code: 401, msg: '未提供 token' });
  }

  try {
    const jwtInstance = new Jwt(token);
    const user = jwtInstance.verifyToken();
    if (user.code !== 200) {
      return res.status(401).json({ code: 401, msg: 'token 无效' });
    }

    const userInfo = await db.query('SELECT role FROM userList WHERE id = ?', [user.data.id]);
    if (userInfo.length === 0 || userInfo[0].role !== '管理员') {
      return res.status(403).json({ code: 403, msg: '您不是管理员，无权操作' });
    }

    req.user = user.data;
    next();
  } catch (err) {
    console.error('验证用户失败:', err);
    res.status(500).json({ code: -1, msg: '验证用户失败', error: err.message });
  }
};

// 新增小说（需要验证用户是作者）
// 所需参数：author_id,title, summary, novel_img, gender, category
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/addnovels
router.post('/addnovels', async (req, res) => {
  // const {  title,author_id, summary, novel_img, gender, category } = req.body;
  const title = req.body.title;
  const author_id = req.body.author_id;
  const summary = req.body.summary;
  const novel_img = req.body.novel_img;
  const gender = req.body.gender;
  const category = req.body.category;
  try {
    const result = await NovelsModel.createNovel(title, author_id, summary, novel_img, gender, category);
    res.status(201).json(result);
  } catch (err) {
    console.error('新增小说失败:', err);
    res.status(500).json({ code: -1, msg: '新增小说失败', error: err.message });
  }
});

// 作者查看自己小说列表
// 所需参数：author_id, page, pageSize,token
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/author
router.get('/author', async (req, res) => {
  const { author_id, page, pageSize } = req.query;
  if (!author_id || !page || !pageSize) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数' });
  }
  try {
    const result = await NovelsModel.getNovelsByAuthor(author_id, page, pageSize);
    res.status(200).json(result);
  } catch (err) {
    console.error('获取小说列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取小说列表失败', error: err.message });
  }
});

// 查看小说信息（通过小说的id
// 所需参数：id,token
// 方式: GET
// 地址：http://127.0.0.1:4000/api/novels/showNovels
router.get('/showNovels', verifyAuthor, async (req, res) => {
  const { id } = req.query; // 从小说ID参数中获取

  if (!id) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 id' });
  }

  try {
    const result = await NovelsModel.getNovelById(id);
    res.status(result.code === 200 ? 200 : 404).json(result);
  } catch (err) {
    console.error('获取小说信息失败:', err);
    res.status(500).json({ code: -1, msg: '获取小说信息失败', error: err.message });
  }
});

// 作者编辑小说信息
// 所需参数：id,title, summary, novel_img,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/updateNovelByAuthor
router.post('/updateNovelByAuthor', verifyAuthor, async (req, res) => {
  const { id, author_id, title, summary, novel_img } = req.body;
  console.log(req.body);

  try {
    const result = await NovelsModel.updateNovelByAuthor(id, author_id, title, summary, novel_img);
    res.status(200).json(result);
  } catch (err) {
    console.error('更新小说信息失败:', err);
    res.status(500).json({ code: -1, msg: '更新小说信息失败', error: err.message });
  }
});

// 作者删除小说
// 所需参数：id,author_id,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/delnovels
router.post('/delnovels', verifyAuthor, async (req, res) => {
  const { id } = req.params;
  const author_id = req.user.id;
  try {
    const result = await NovelsModel.deleteNovelByAuthor(id, author_id);
    res.status(200).json(result);
  } catch (err) {
    console.error('删除小说失败:', err);
    res.status(500).json({ code: -1, msg: '删除小说失败', error: err.message });
  }
});

// 管理员查看所有小说列表(顺序按id)
// 所需参数：page,pageSize,token
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/admin_novels
router.get('/admin_novels', verifyAdmin, async (req, res) => {
  const { page = 1, pageSize = 10 } = req.query;

  try {
    const result = await NovelsModel.getNovelsByAdmin(page, pageSize);
    res.status(200).json(result);
  } catch (err) {
    console.error('获取小说列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取小说列表失败', error: err.message });
  }
});

// 管理员查看所有更新章节列表(所有章节列表)
// 所需参数：page,pageSize,token
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/chapters/admin
router.get('/chapters/admin', verifyAdmin, async (req, res) => {
  const { page = 1, pageSize = 10 } = req.query;

  try {
    const result = await NovelsModel.getChaptersByAdmin(page, pageSize);
    res.status(200).json(result);
  } catch (err) {
    console.error('获取章节列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取章节列表失败', error: err.message });
  }
});

// 管理员更改新发布小说审核状态(等待中、通过、拒绝)
// 所需参数：id,status,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/chapter_status
router.post('/chapter_status', verifyAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = await NovelsModel.updateNovelStatusByAdmin(id, status);
    res.status(200).json(result);
  } catch (err) {
    console.error('更新小说审核状态失败:', err);
    res.status(500).json({ code: -1, msg: '更新小说审核状态失败', error: err.message });
  }
});

// 获取章节名字（通过章节ID）
// 所需参数：id
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/getChapterNameById
router.get('/getChapterNameById', async (req, res) => {
  console.log("获取章节名字");
  const {id} = req.query;
  if (!id) {
      return res.status(400).json({ code: 400, msg: '缺少必要参数 id' });
  }
  try {
      const chapterName = await NovelsModel.getChapterNameById(id);
      console.log("----获取章节名字（通过章节ID）----",chapterName);
      if (chapterName) {
          res.json({ code: 200, data: chapterName });
      } else {
          res.json({ code: 404, msg: '章节未找到' });
      }
  } catch (error) {
      console.error('获取章节名字失败:', error);
      res.status(500).json({ code: -1, msg: '请求失败', error: error.message });
  }
});

// 获取小说章节列表（通过小说ID）
// 所需参数：novel_id,page,pageSize
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/getChapterByNovelId
router.get('/getChapterByNovelId', async (req, res) => {
  const { novel_id, page , pageSize } = req.query;
  console.log(novel_id, page, pageSize);
  // 参数校验
  if (!novel_id) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 novel_id' });
  }
  try {
    // 调用模型方法获取章节列表
    const result = await NovelsModel.getChaptersByNovelId(novel_id, page, pageSize);

    // 根据结果返回响应
    if (result.code === 200) {
      res.status(200).json(result);
    } else {
      res.status(404).json(result); // 如果小说不存在或无章节
    }
  } catch (err) {
    console.error('获取章节列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取章节列表失败', error: err.message });
  }
});

// 获取小说章节列表（通过作者ID）
// 所需参数：author_id,page,pageSize
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/getChaptersByAuthorId
router.get('/getChaptersByAuthorId', async (req, res) => {
  const { author_id, page, pageSize } = req.query;
  console.log(author_id, page, pageSize);
  if (!author_id) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 author_id' });
  }
  if (!page || !pageSize) {
    return res.status(400).json({
      code: -1,
      msg: '缺少必要参数: page 或 pageSize'
    });
  }
  try {
    // 调用模型方法获取章节列表
    const result = await NovelsModel.getChaptersByAuthorId(author_id, page, pageSize);

    // 根据结果返回响应
    if (result.code === 200) {
      res.status(200).json(result);
    } else {
      res.status(404).json(result); // 如果小说不存在或无章节
    }
  } catch (err) {
    console.error('获取章节列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取章节列表失败', error: err.message });
  }
});

// 获取小说章节列表（通过书名）
// 所需参数：title,page,pageSize
// 方式：GET
// 地址:http://127.0.0.1:4000/api/novels/getChapterByTitle
router.get('/getChapterByTitle', async (req, res) => {
  const { title, page = 1, pageSize = 10 } = req.query;

  // 参数校验
  if (!title) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 title' });
  }

  try {
    // 调用模型方法获取章节列表
    const result = await NovelsModel.getChaptersByTitle(title, page, pageSize);

    // 根据结果返回响应
    if (result.code === 200) {
      res.status(200).json(result);
    } else {
      res.status(404).json(result); // 如果小说不存在或无章节
    }
  } catch (err) {
    console.error('获取章节列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取章节列表失败', error: err.message });
  }
});

// 作者编辑章节
// 所需参数：id, novel_id, title, content, author_id,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/updateChapter
router.post('/updateChapter', verifyAuthor, async (req, res) => {
  const { id, novel_id, title, content, author_id } = req.body;
  console.log('请求参数：', req.body);

  // 参数校验
  if (!id || !title || !content) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数' });
  }

  try {
    // 调用模型方法更新章节
    const result = await NovelsModel.updateChapter(id, novel_id, title, content, author_id);

    // 根据结果返回响应
    if (result.code === 200) {
      res.status(200).json(result);
    } else {
      res.status(404).json(result); // 如果章节不存在或无权限
    }
  } catch (err) {
    console.error('编辑章节失败:', err);
    res.status(500).json({ code: -1, msg: '编辑章节失败', error: err.message });
  }
});

// 查看某一章节
// 所需参数：id
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/getChapterById
router.get('/getChapterById', async (req, res) => {
  const { id } = req.query;
  if (!id) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 id' });
  }
  try {
    const result = await NovelsModel.getChapterById(id);
    res.status(result.code === 200 ? 200 : 404).json(result);
  } catch (err) {
    console.error('获取章节失败:', err);
    res.status(500).json({ code: -1, msg: '获取章节失败', error: err.message });
  }
});

// 作者新增章节 
// 所需参数 novel_id, title, content, author_id，token
// 方式: POST
// 地址：http://127.0.0.1:4000/api/novels/addChapter
router.post('/addChapter', verifyAuthor, async (req, res) => {
  // 从请求体中获取参数
  const { author_id, novel_id, title, content } = req.body;
  // 参数校验
  if (!novel_id || !title || !content) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数' });
  }

  try {
    // 调用模型方法新增章节
    const result = await NovelsModel.addChapter(novel_id, title, content, author_id);

    // 根据结果返回响应
    if (result.code === 200) {
      res.status(201).json(result); // 使用 201 表示资源创建成功
    } else {
      res.status(404).json(result); // 如果小说不存在或无权限
    }
  } catch (err) {
    console.error('新增章节失败:', err);
    res.status(500).json({ code: -1, msg: '新增章节失败', error: err.message });
  }
});

// 作者删除某小说对应的某一章
// 所需参数：id, author_id,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/delnovels_Chapters
router.post('/delnovels_Chapters', verifyAuthor, async (req, res) => {
  // 从请求体中获取参数
  const { id, author_id } = req.body; // 章节ID

  // 参数校验
  if (!id) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 id' });
  }

  try {
    // 调用模型方法删除章节
    const result = await NovelsModel.deleteChapter(id, author_id);

    // 根据结果返回响应
    if (result.code === 200) {
      res.status(200).json(result);
    } else {
      res.status(404).json(result); // 如果章节不存在或无权限
    }
  } catch (err) {
    console.error('删除章节失败:', err);
    res.status(500).json({ code: -1, msg: '删除章节失败', error: err.message });
  }
});

// 审核

// 管理员按时间查看所有章节
// 所需参数：page,pageSize,token
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/chapters/admin_time
router.get('/chapters/admin_time', async (req, res) => {
  const { page, pageSize } = req.query;
  try {
    const result = await NovelsModel.getAllChaptersByTime(page, pageSize);
    res.status(200).json(result);
  } catch (err) {
    console.error('获取章节列表失败:', err);
  }
})

// 管理员更改小说章节审核状态
// 所需参数：id,status,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/updateChapterStatus
router.post('/updateChapterStatus', async (req, res) => {
  const { id, status } = req.body;
  try {
    const result = await NovelsModel.updateChapterStatus(id, status);
    res.status(200).json(result);
  }
  catch (err) {
    console.error('更新章节状态失败:', err);
    res.status(500).json({ code: -1, msg: '更新章节状态失败', error: err.message });
  }
})

// 管理员按时间查看所有小说
// 所需参数：page,pageSize,token
// 方式：GET
// 地址：http://127.0.0.1:4000/api/novels/novels/admin_time
router.get('/novels/admin_time', async (req, res) => {
  const { page, pageSize } = req.query;
  console.log('请求参数：', req.query);
  console.log(page, pageSize);
  try {
    const result = await NovelsModel.getAllNovelsByTime(page, pageSize)
    res.status(200).json(result);
  }
  catch (err) {
    console.error('获取小说列表失败:', err);
  }
})

// 管理员修改小说的审核状态
// 所需参数：id,status,token
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/updateNovelStatus
router.post('/updateNovelStatus', async (req, res) => {
  const { id, status } = req.body;
  console.log('请求参数：', id, status);
  try {
    const result = await NovelsModel.updateNovelStatus(id, status);
    res.status(200).json(result);
  } catch (err) {
    console.error('更新章节状态失败:', err);
    res.status(500).json({ code: -1, msg: '更新章节状态失败', error: err.message });
  }
});

// 查看系统公告
// 方式：GET
// 地址: http://127.0.0.1:4000/api/novels/notice
router.get('/notice', async (req, res) => {
  try {
    const result = await NovelsModel.getNotice();
    res.status(200).json(result);
  } catch (err) {
    console.error('获取公告失败:', err);
    res.status(500).json({ code: -1, msg: '获取公告失败', error: err.message });
  }
});

// 管理员发布公告
// 参数：content,userList_id
// 方式：POST
// 地址：http://127.0.0.1:4000/api/novels/addnotice
router.post('/addnotice', async (req, res) => {
  console.log('请求参数：', req.body);
  const { content, userList_id } = req.body;
  try {
    const result = await NovelsModel.addNotice(content, userList_id);
    res.status(200).json(result);
  } catch (err) {
    console.error('发布公告失败:', err);
    res.status(500).json({ code: -1, msg: '发布公告失败', error: err.message });
  }
});

// 读者
// 获取小说排行（按人气）
// 地址： /api/user/novels/getNovelsByPopularity
// 所需参数：page, pageSize
// 方式：GET
// 实例：http://localhost:4000/api/novels/getNovelsByPopularity
router.get('/getNovelsByPopularity', async (req, res) => {
  // 获取参数
  const { page, pageSize } = req.query;
  // 参数校验
  if (!page || !pageSize) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 page 或 pageSize' });
  }
  try {

    // 调用模型方法
    const result = await NovelsModel.getNovelsByPopularity(parseInt(page), parseInt(pageSize));
    // 返回响应
    res.status(200).json(result);
  } catch (err) {
    console.error('获取小说排行失败:', err);
    res.status(500).json({ code: -1, msg: '获取小说排行失败', error: err.message });
  }
});


// 获取小说详情列表（通过分类）
// 地址： /api/user/novels/getNovelsByCategory
// 所需参数：category, page, pageSize
// 方式：GET
// 实例：http://localhost:4000/api/novels/getNovelsByCategory?category=玄幻&page=1&pageSize=10
router.get('/getNovelsByCategory', async (req, res) => {
  try {
    const { category, page, pageSize } = req.query;
    const result = await NovelsModel.getNovelsByCategory(category, page, pageSize);
    res.status(200).json(result);
  } catch (err) {
    console.error('获取小说详情列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取小说详情列表失败', error: err.message });
  }
});

// 通过书名模糊搜素小说列表
// 地址： /api/user/novels/getNovelsByTitleKeyword
// 所需参数：keyword, page, pageSize
// 方式：GET
// 实例：http://localhost:4000/api/novels/getNovelsByTitleKeyword?keyword=斗&page=1&pageSize=10
router.get('/getNovelsByTitleKeyword', async (req, res) => {
  try {
    const { keyword, page, pageSize } = req.query;
    const result = await NovelsModel.getNovelsByTitleKeyword(keyword, page, pageSize);
    res.status(200).json(result);
  } catch (err) {
    console.error('获取小说列表失败:', err);
    res.status(500).json({ code: -1, msg: '获取小说列表失败', error: err.message });
  }
});

// 查看小说信息2（通过小说的id
// 所需参数：id
// 方式: GET
// 地址：http://127.0.0.1:4000/api/novels/shownoves2
router.get('/shownoves2', async (req, res) => {
  const { id } = req.query; // 从小说ID参数中获取
  if (!id) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 id' });
  }
  try {
    const result = await NovelsModel.getNovelById(id);
    res.status(result.code === 200 ? 200 : 404).json(result);
  } catch (err) {
    console.error('获取小说信息失败:', err);
    res.status(500).json({ code: -1, msg: '获取小说信息失败', error: err.message });
  }
});

// 获取最近更新的小说章节
// 地址： /api/user/novels/getRecentUpdatedNovels
// 所需参数：page, pageSize
// 方式：GET
// 实例：http://localhost:4000/api/novels/getRecentUpdatedNovels?page=1&pageSize=10
router.get('/getRecentUpdatedNovels', async (req, res) => {
  try {
      const { page, pageSize } = req.query;

      // 检查所有必需的参数是否存在
      if (!page || !pageSize) {
          return res.status(400).json({
              code: -1,
              msg: '缺少参数: page, pageSize'
          });
      }

      // 调用模型方法获取最近更新的小说章节
      const result = await NovelsModel.getRecentUpdatedNovels(page, pageSize);

      // 返回成功响应
      res.status(200).json({
          code: result.code,
          msg: result.msg,
          data: result.data
      });
  } catch (error) {
      // 捕获异常并返回错误响应
      console.error('获取最近更新的小说章节失败:', error);
      res.status(500).json({
          code: -1,
          msg: '服务器内部错误',
          error: error.message
      });
  }
});

// 获取最新通过审核的小说（获取最新发布小说）
// 地址： /api/user/novels/getLatestPublishedNovels
// 所需参数：page, pageSize
// 方式：GET
// 实例：http://localhost:4000/api/novels/getLatestPublishedNovels?page=1&pageSize=10
router.get('/getLatestPublishedNovels', async (req, res) => {
  try {
      const { page, pageSize } = req.query;

      // 检查所有必需的参数是否存在
      if (!page || !pageSize) {
          return res.status(400).json({
              code: -1,
              msg: '缺少参数: page, pageSize'
          });
      }

      // 调用模型方法获取最新通过审核的小说
      const result = await NovelsModel.getLatestPublishedNovels(page, pageSize);

      // 返回成功响应
      res.status(200).json({
          code: result.code,
          msg: result.msg,
          data: result.data
      });
  } catch (error) {
      // 捕获异常并返回错误响应
      console.error('获取最新通过审核的小说失败:', error);
      res.status(500).json({
          code: -1,
          msg: '服务器内部错误',
          error: error.message
      });
  }
});

// 获取章节信息（通过id）
// 地址： /api/user/novels/getChapterById
// 所需参数：id
// 方式：GET
// 实例：http://localhost:4000/api/novels/getChapterById?id=1
router.get('/getChapterById', async (req, res) => {
  try {
    const { id } = req.query;
    const result = await NovelsModel.getChapterById(id);
    res.status(200).json(result);
  } catch (err) {
    console.error('获取章节信息失败:', err);
    res.status(500).json({ code: -1, msg: '获取章节信息失败',error: err.message });
  }
})
// 增加小说人气值
// 地址： /api/user/novels/increasePopularity1
// 所需参数:novelId
// 方式：GET
// 实例：http://localhost:4000/api/novels/increasePopularity1?novelId=14
router.get('/increasePopularity1', async (req, res) => {
  try {
    const { novelId } = req.query;
    const result = await NovelsModel.increasePopularity1(novelId);
    res.status(200).json(result);
  } catch (err) {
    console.error('增加小说人气值失败:', err);
    res.status(500).json({ code: -1, msg: '增加小说人气值失败', error: err.message});
  }
});

// 增加章节人气值
// 地址： /api/user/novels/increasePopularity2
// 所需参数:chapterId
// 方式：GET
// 实例：http://localhost:4000/api/novels/increasePopularity2?chapterId=14
router.get('/increasePopularity2', async (req, res) => {
  try {
    const { chapterId } = req.query;
    const result = await NovelsModel.increasePopularity2(chapterId);
    res.status(200).json(result);
  } catch (err) {
    console.error('增加章节人气值失败:', err);
    res.status(500).json({ code: -1, msg: '增加章节人气值失败', error: err.message})
  }
})

// 统计小说所有章节的总字数
// 地址： /api/user/novels/getTotalWordsByNovelId
// 所需参数:novelId
// 方式：GET
// 实例：http://localhost:4000/api/novels/getTotalWordsByNovelId?novelId=16
router.get('/getTotalWordsByNovelId', async (req, res) => {
  const { novelId } = req.query;
  // 参数校验
  if (!novelId) {
    return res.status(400).json({ code: 400, msg: '缺少必要参数 novelId' });
  }
  try {
    // 调用模型方法统计小说所有章节的总字数
    const result = await NovelsModel.getTotalWordsByNovelId(novelId);
    // 根据结果返回响应
    if (result.code === 200) {
      res.status(200).json(result);
    } else {
      res.status(404).json(result); // 如果小说不存在
    }
  } catch (err) {
    console.error('统计小说所有章节的总字数失败:', err);
    res.status(500).json({ code: -1, msg: '统计小说所有章节的总字数失败', error: err.message });
  }
});

// 
//把当前这个路由挂在模块系统对象上
module.exports = router;