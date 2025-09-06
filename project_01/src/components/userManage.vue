<template>
  <div class="userManage">
    <h3>用户管理</h3>
    <button class="add_users" @click="addusers">添加用户</button>

    <!-- 搜索框 -->
    <div class="search-bar">
      <input style="width: 20vw;" type="text" v-model="searchQuery" placeholder="请输入账号或昵称进行搜索" />
      <button @click="handleSearch">搜索</button>
    </div>

    <!-- 提交表单(添加用户) -->
    <div class="myform_all" v-if="ishow">
      <div class="getmyform">
        <button class="close_form" @click="closeForm">关闭</button>
        <form @submit.prevent="submitForm">
          <div>
            <label for="nickName">昵称:</label>
            <input type="text" id="nickName" v-model="getnickName" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="account">账号:</label>
            <input type="text" id="account" v-model="getaccount" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="password">密码:</label>
            <input type="password" id="password" v-model="getpassword" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="imgUrl">头像:</label>
            <input type="imgUrl" id="imgUrl" v-model="getimgUrl" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="age">年龄:</label>
            <input type="age" id="age" v-model="getage" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="sex">性别:</label>
            <input type="sex" id="sex" v-model="getsex" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="email">邮箱:</label>
            <input type="email" id="email" v-model="getemail" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="phone">手机号:</label>
            <input type="phone" id="phone" v-model="getphone" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="role">角色:</label>
            <select id="role" v-model="getrole" required style="background-color: #e8f0fe; width: 100%; padding: 8px; box-sizing: border-box;">
              <option value="管理员">管理员</option>
              <option value="读者">读者</option>
              <option value="作者">作者</option>
            </select>
          </div>
          <button type="submit" class="submit_btn">提交</button>
        </form>
        <p v-if="message" :class="messageType">{{ message }}</p>
      </div>
    </div>

    <!-- 提交表单（修改用户） -->
    <div class="myform_all" v-if="ishow1">
      <div class="getmyform">
        <button class="close_form" @click="closeUpdateForm">关闭</button>
        <form @submit.prevent="updateForm">
          <div>
            <label for="updatenickName">昵称:</label>
            <input type="text" id="updatenickName" v-model="updatenickName" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updateaccount">账号:</label>
            <input type="text" id="updateaccount" v-model="updateaccount" readonly required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updatepassword">密码:</label>
            <input type="password" id="updatepassword" v-model="updatepassword" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updateimgUrl">头像:</label>
            <input type="imgUrl" id="updateimgUrl" v-model="updateimgUrl" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updateage">年龄:</label>
            <input type="age" id="updateage" v-model="updateage" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updatesex">性别:</label>
            <input type="sex" id="updatesex" v-model="updatesex" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updateemail">邮箱:</label>
            <input type="email" id="updateemail" v-model="updateemail" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updatephone">手机号:</label>
            <input type="phone" id="updatephone" v-model="updatephone" required style="background-color: #e8f0fe;">
          </div>
          <div>
            <label for="updaterole">角色:</label>
            <select id="updaterole" v-model="updaterole" required style="background-color: #e8f0fe; width: 100%; padding: 8px; box-sizing: border-box;">
              <option value="管理员">管理员</option>
              <option value="读者">读者</option>
              <option value="作者">作者</option>
            </select>
          </div>
          <button type="submit" class="submit_btn">提交</button>
        </form>
        <p v-if="message" :class="messageType">{{ message }}</p>
      </div>
    </div>

    <!-- 表格 -->
    <el-table :data="usersData" style="width: 100%" height="60vh">
      <el-table-column fixed prop="account" label="账号" width="150" />
      <el-table-column prop="nickName" label="昵称" width="160" />
      <el-table-column prop="sex" label="性别" width="100" />
      <el-table-column prop="age" label="年龄" width="100" />
      <el-table-column prop="createAt" label="创建时间" width="140" />
      <el-table-column label="头像" width="134">
        <template #default="scope">
          <img :src="scope.row.imgUrl" alt="头像" style="width: 40px; height: 40px; border-radius: 50%;" />
        </template>
      </el-table-column>
      <el-table-column prop="email" label="邮箱" width="170" />
      <el-table-column prop="phone" label="手机号" width="200" />
      <el-table-column prop="id" label="id" width="100" />
      <el-table-column prop="role" label="身份" width="100" />
      <el-table-column prop="operation" label="操作" width="100">
        <template #default="scope">
          <button @click="handleDelete(scope.row)" class="del_btn">删除</button>
          <button @click="openupdata(scope.row)" class="update_btn">修改</button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <el-pagination @current-change="handlePageChange" :current-page="currentPage" :page-size="pageSize" :total="total"
      layout="total, prev, pager, next" style="margin-top: 20px;" />
  </div>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus'
import { ref, computed } from 'vue'

// 获取用户列表
import { userList } from '@/api/request'
// 删除用户
import { deleuser } from '@/api/request'
// 添加用户
import { add1 } from '@/api/request'
// 修改用户
import { update1 } from '@/api/request'
// 搜索用户
import { search } from '@/api/request'

// 定义 usersData 为响应式引用
const usersData = ref([])

// 定义变量ishow来获取添加表单显隐
const ishow = ref(false)
// 定义变量ishow1来获取修改表单显隐
const ishow1 = ref(false)

// 定义9个变量来获取注册所需的数据
const getnickName = ref('')
const getaccount = ref('')
const getpassword = ref('')
const getimgUrl = ref('')
const getage = ref('')
const getsex = ref('')
const getemail = ref('')
const getphone = ref('')
const getrole = ref('')

// 定义修改用户表单所需的数据
const updatenickName = ref('')
const updateaccount = ref('')
const updatepassword = ref('')
const updateimgUrl = ref('')
const updateage = ref('')
const updatesex = ref('')
const updateemail = ref('')
const updatephone = ref('')
const updaterole = ref('')

// 定义搜索关键字
const searchQuery = ref('')


// 定义用户响应接口（更改时间戳格式）
interface UserResponse {
  account: string;
  nickName: string;
  sex: string;
  age: number;
  createAt: string; // ISO 8601 时间戳格式
  imgUrl: string;
  email: string;
  phone: string;
  role: string;
  id: number;
}

const message = ref('')
const messageType = ref('')

const router = useRouter()

// 当前页码
const currentPage = ref(1)
// 每页记录数
const pageSize = ref(10)
// 总记录数
const total = ref(0)

// 计算总页数
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

// 定义函数获取用户列表
const userListFn = async (page = 1, pageSize = 10) => {
  await userList({ page, pageSize }).then(content => {
    const { code, total: totalCount, result } = content
    if (code === 200) {
      // 更新 total 的值（页数）
      total.value = totalCount
      // 更新 usersData 的值
      // 处理 createAt 时间戳
      const formattedResult = result.map((user: UserResponse) => {
        const createAtTimestamp = user.createAt
        // 将 ISO 8601 格式的时间戳转换为本地时间
        const formattedCreateAt = new Date(createAtTimestamp).toLocaleString()

        return {
          ...user,
          createAt: formattedCreateAt
        }
      })

      usersData.value = formattedResult
    }
  })
}

// 初始化用户列表
userListFn(currentPage.value, pageSize.value)

// 处理分页组件的页码变化
const handlePageChange = (newPage: number) => {
  currentPage.value = newPage
  if (searchQuery.value.trim() === '') {
    userListFn(newPage, pageSize.value)
  } else {
    handleSearch()
  }
}

interface User {
  account: string;
  nickName: string;
  sex: string;
  age: number;
  createAt: string;
  imgUrl: string;
  email: string;
  phone: string;
  role: string;
  id: number;
}
interface User1 {
  account: string;
  nickName: string;
  password: string;
  sex: string;
  age: number;
  createAt: string;
  imgUrl: string;
  email: string;
  phone: string;
  role: string;
  id: number;
}
// 获取token
const mytoken = localStorage.getItem("TOKEN");

// 删除用户
const handleDelete = async (row: User) => {
  ElMessageBox.confirm('确定要删除该用户吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      // 用户点击确定，执行删除操作
      if (row.role === '管理员') {
        // 提示不能删除管理员
        ElMessage({
          type: 'error',
          message: '不能删除管理员',
        });
      } else {
        try {
          // 发送删除请求
          const response = await deleuser({ token: mytoken, account: row.account });

          // 处理删除请求响应
          if (response.code === 200) {
            // 删除成功，刷新用户列表
            userListFn(currentPage.value, pageSize.value);
            ElMessage({
              type: 'success',
              message: '删除成功',
            });
          } else {
            // 删除失败
            console.log("删除失败", response.message || "未知错误");
            ElMessage({
              type: 'error',
              message: '删除失败',
            });
          }
        } catch (error) {
          // 删除请求失败
          console.error("删除请求失败:", error);
          ElMessage({
            type: 'error',
            message: '删除请求失败',
          });
        }
      }
    })
    .catch(() => {
      // 用户取消删除
      ElMessage({
        type: 'info',
        message: '取消删除',
      });
    });
};

// 唤醒添加用户界面
const addusers = async () => {
  ishow.value = true;
}

// 唤醒修改用户界面
const openupdata = (row: User1) => {

  // 预填用户信息
  updatenickName.value = row.nickName;
  updateaccount.value = row.account;
  updatepassword.value = row.password;
  updateimgUrl.value = row.imgUrl;
  updateage.value = row.age.toString();
  updatesex.value = row.sex;
  updateemail.value = row.email;
  updatephone.value = row.phone;
  updaterole.value = row.role;
  // 显示修改用户表单
  ishow1.value = true;
}

// 提交添加用户表单
const submitForm = () => {
  // 处理表单提交逻辑
  submitFormData();
}

// 关闭添加用户表单
const closeForm = async () => {
  ishow.value = false;
  clearForm();
  router.go(0);
}

// 清空添加用户表单
const clearForm = () => {
  getnickName.value = '';
  getaccount.value = '';
  getpassword.value = '';
  getimgUrl.value = '';
  getage.value = '';
  getsex.value = '';
  getemail.value = '';
  getphone.value = '';
  getrole.value = '';
}

// 添加用户
const submitFormData = async () => {
  // 提交表单数据到服务器
  const data = {
    nickName: getnickName.value,
    account: getaccount.value,
    password: getpassword.value,
    imgUrl: getimgUrl.value,
    age: getage.value,
    sex: getsex.value,
    email: getemail.value,
    phone: getphone.value,
    role: getrole.value,
    token: mytoken
  };
  console.log(data);
  // 发送请求
  try {
    const response = await add1(data);
    console.log(response);
    if (response.code === 200) {
      message.value = '提交成功';
      messageType.value = 'success';
      clearForm();
      ElMessage({
        type: 'success',
        message: '提交成功',
      })
    } else {
      message.value = '提交失败';
      messageType.value = 'error';
      ElMessage({
        type: 'error',
        message: '提交失败',
      })
    }
  } catch (error) {
    console.error('注册失败:', error);
  }
}

// 提交修改用户表单
const updateForm = () => {
  // 处理表单提交逻辑
  handleUpdate();
}

// 关闭修改用户表单
const closeUpdateForm = async () => {
  ishow1.value = false;
  clearUpdateForm();
  router.go(0);
}

// 清空修改用户表单
const clearUpdateForm = () => {
  updatenickName.value = '';
  updateaccount.value = '';
  updatepassword.value = '';
  updateimgUrl.value = '';
  updateage.value = '';
  updatesex.value = '';
  updateemail.value = '';
  updatephone.value = '';
  updaterole.value = '';
}

// 修改用户
const handleUpdate = async () => {
  // 提交表单数据到服务器
  const data = {
    nickName: updatenickName.value,
    account: updateaccount.value,
    password: updatepassword.value,
    imgUrl: updateimgUrl.value,
    age: updateage.value,
    sex: updatesex.value,
    email: updateemail.value,
    phone: updatephone.value,
    role: updaterole.value,
    token: mytoken
  };
  console.log("修改用户data=>", data);
  // 发送请求
  try {
    const response = await update1(data);
    console.log(response);
    if (response.code == 200) {
      message.value = '修改成功';
      messageType.value = 'success';
      clearUpdateForm();
      ElMessage({
        type: 'success',
        message: '修改成功',
      })
      // 刷新用户列表
      userListFn(currentPage.value, pageSize.value);
      // 关闭修改用户表单
      closeUpdateForm();
    } else {
      message.value = '修改失败';
      messageType.value = 'error';
      ElMessage({
        type: 'error',
        message: '修改失败',
      })
    }
  } catch (error) {
    console.error('修改失败:', error);
  }
}

// 搜索用户
const handleSearch = async () => {
  if (searchQuery.value.trim() === '') {
    // 如果搜索关键字为空，则重新加载所有用户
    userListFn(currentPage.value, pageSize.value)
  } else {
    try {
      const response = await search({ keyword: searchQuery.value, page: currentPage.value, pageSize: pageSize.value });
      if (response.code === 200) {
        const { total: totalCount, result } = response
        total.value = totalCount
        usersData.value = result.map((user: UserResponse) => {
          const createAtTimestamp = user.createAt
          const formattedCreateAt = new Date(createAtTimestamp).toLocaleString()
          return {
            ...user,
            createAt: formattedCreateAt
          }
        })
      } else {
        ElMessage({
          type: 'error',
          message: '搜索失败',
        })
      }
    } catch (error) {
      console.error('搜索请求失败:', error)
      ElMessage({
        type: 'error',
        message: '搜索请求失败',
      })
    }
  }
}

</script>

<style lang="scss" scoped>
.userManage {
  width: 100%;

  h3 {
    margin-bottom: 2vh;
    display: inline-flex;
  }

  .search-bar {
    margin-bottom: 2vh;
    display: flex;
    align-items: center;

    input {
      width: 200px;
      padding: 8px;
      margin-right: 10px;
    }

    button {
      padding: 8px 16px;
      cursor: pointer;

      &:hover {
        background-color: #d6daff;
      }
    }
  }

  .myform_all {
    display: block;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.6);
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1000;

    .getmyform {
      width: 70vw;
      height: 70vh;
      background-color: rgb(255, 255, 255);
      position: relative;
      top: 15vh;
      left: 15vw;
      overflow: auto;
      .close_form {
        position: relative;
        right: 0vw;
        margin-left: 65vw;
        width: 5vw;
        height: 4vh;
        margin-bottom: 20px;
        cursor: pointer;

        &:hover {
          background-color: #ff3737;
          color: white;
        }
      }
    }
  }

  .add_users {
    z-index: 100;
    position: relative;
    display: inline-flex;
    margin-left: 52vw;
    height: 30px;
    line-height: 30px;
    background-color: transparent;
    cursor: pointer;

    &:hover {
      background-color: #8591ff;
    }
  }
}

.el-table--fit {
  background-color: rgb(0, 0, 0);
}

.del_btn {
  background-color: #ff3737;
  color: white;
  cursor: pointer;
}
</style>

<style scoped lang="scss">
.el-table {
  background-color: white !important;
}

.el-table__body-wrapper {
  background-color: white !important;
}

// 更改数据空白的背景色

.myform_all {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
}

.getmyform {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.close_form {
  float: right;
  margin-bottom: 10px;
}

form div {
  margin-bottom: 10px;
}

form label {
  display: block;
  margin-bottom: 5px;
}

form input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}

p.success {
  color: green;
}

p.error {
  color: red;
}

.submit_btn {
  width: 10vw;
  height: 4vh;
  position: relative;
  margin-left: 50vw;
  cursor: pointer;

  &:hover {
    background-color: #d6daff;
  }
}
</style>