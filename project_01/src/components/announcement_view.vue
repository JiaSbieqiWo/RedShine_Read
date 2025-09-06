<template>
    <div class="SystemView">
      <h3>公告设置</h3>
  
      <!-- 新增公告表单 -->
      <el-form :model="newAnnouncement" label-width="80px" class="announcement-form">
        <el-form-item label="内容">
          <el-input
            v-model="newAnnouncement.content"
            type="textarea"
            :rows="4"
            placeholder="请输入公告内容"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAddAnnouncement">发布公告</el-button>
        </el-form-item>
      </el-form>
  
      <!-- 公告列表 -->
      <el-table :data="announcements" style="width: 100%" v-loading="loading">
        <el-table-column prop="content" label="内容"></el-table-column>
        <el-table-column prop="createAt" label="发布时间" width="180"></el-table-column>
      </el-table>
    </div>
  </template>
  
  <script lang="ts" setup>
  import { ref, onMounted } from 'vue';
  import { ElMessage } from 'element-plus';
  import { getNotice, add_notice } from '@/api/request';
  interface Announcement {
    id: number;
    content: string;
    createAt: string;
  }
  
  const announcements = ref<Announcement[]>([]);
  const loading = ref(false);
  const newAnnouncement = ref({
    content: ''
  });
  
  // 获取公告列表
  const fetchAnnouncements = async () => {
    loading.value = true;
    try {
      const response = await getNotice();
      console.log('公告返回数据:', response);
      
      if (response.code === 200 && Array.isArray(response.data)) {
        announcements.value = response.data.map((item: any) => ({
          id: item.id,
          content: item.content,
          createAt: item.createAt
        }));
      } else {
        ElMessage.error(response.message || '获取公告列表失败');
      }
    } catch (error) {
      console.error('请求异常:', error);
      ElMessage.error('服务器异常');
    } finally {
      loading.value = false;
    }
  };
  
  // 发布公告
  const handleAddAnnouncement = async () => {
    if (!newAnnouncement.value.content) {
      ElMessage.warning('请填写内容');
      return;
    }
    console.log("发布公告：",newAnnouncement.value.content);
    // const user_id = localStorage.getItem('user_id');
    const user_id =1;
    try {
      const response = await add_notice({
        content: newAnnouncement.value.content,
        userList_id:user_id
      });
      if (response.code === 200) {
        ElMessage.success('公告发布成功');
        newAnnouncement.value.content = '';
        fetchAnnouncements(); // 刷新列表
      } else {
        ElMessage.error(response.message || '公告发布失败');
      }
    } catch (error) {
      console.error('请求异常:', error);
      ElMessage.error('服务器异常');
    }
  };
  

  
  onMounted(() => {
    fetchAnnouncements();
  });
  </script>
  
  <style lang="scss" scoped>
  .SystemView {
    padding: 20px;
    background-color: #f5f7fa;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  }
  
  .announcement-form {
    margin-bottom: 20px;
  }
  </style>