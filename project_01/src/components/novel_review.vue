<template>
    <div class="novel_review">
      <h3>小说审核管理</h3>
      <el-table :data="novels" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="100"></el-table-column>
        <el-table-column prop="title" label="小说标题" width="200"></el-table-column>
        <el-table-column prop="author" label="作者" width="150"></el-table-column>
        <el-table-column prop="createAt" label="创建时间" width="180"></el-table-column>
        <el-table-column prop="status" label="审核状态" width="120">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button
              size="small"
              @click="handleApprove(scope.row)"
              :disabled="scope.row.status === STATUS.APPROVED"
            >
              批准
            </el-button>
            <el-button
              size="small"
              type="danger"
              @click="handleReject(scope.row)"
              :disabled="scope.row.status === STATUS.REJECTED"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pagination.page"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
      ></el-pagination>
    </div>
  </template>
  
  <script lang="ts" setup>
  import { ref, reactive, onMounted } from 'vue';
  import { ElMessage } from 'element-plus';
  import { looknovels_all, change_novels_all } from '@/api/request';
  
  enum STATUS {
    PENDING = '等待中',
    APPROVED = '通过',
    REJECTED = '拒绝'
  }
  
  interface Novel {
    id: number;
    title: string;
    author: string;
    createAt: string;
    status: STATUS;
  }
  
  interface Pagination {
    page: number;
    pageSize: number;
    total: number;
  }
  
  const novels = ref<Novel[]>([]);
  const pagination = reactive<Pagination>({
    page: 1,
    pageSize: 10,
    total: 0
  });
  const loading = ref(false);
  
  const getToken = () => localStorage.getItem('token') || '';
  
  // 获取小说列表
  const fetchNovels = async () => {
    loading.value = true;
    try {
      const response = await looknovels_all({
        page: pagination.page,
        pageSize: pagination.pageSize
      });
      console.log('API 返回数据:', response); // 打印完整响应
      console.log('response.data:', response.data); // 打印 data 字段
      if (response.code === 200 && Array.isArray(response.data)) {
        // 处理数据字段映射
        novels.value = response.data.map((item: any) => ({
          id: item.id,
          title: item.title,
          author: item.author,
          createAt: item.createAt,
          status: item.status
        }));
        pagination.total = response.total || response.data.length || 0; // 使用 total 字段或数组长度
      } else {
        ElMessage.error(response.message || '获取小说列表失败');
      }
    } catch (error) {
      console.error('请求异常:', error);
      ElMessage.error('服务器异常');
    } finally {
      loading.value = false;
    }
  };
  // 更新小说状态
  const updateNovelStatus = async (id: number, status: STATUS) => {
    console.log('更新小说状态:', id, status);
    try {
      const response = await change_novels_all({
        id,
        status
      });
      if (response.code === 200) {
        ElMessage.success(`小说已${status === STATUS.APPROVED ? '通过' : '拒绝'}`);
        fetchNovels(); // 刷新列表
      } else {
        ElMessage.error(response.message || '操作失败');
      }
    } catch (error) {
      console.error('请求异常:', error);
      ElMessage.error('服务器异常');
    }
  };
  
  // 批准小说
  const handleApprove = (row: Novel) => {
    updateNovelStatus(row.id, STATUS.APPROVED);
  };
  
  // 拒绝小说
  const handleReject = (row: Novel) => {
    updateNovelStatus(row.id, STATUS.REJECTED);
  };
  
  // 分页大小变化
  const handleSizeChange = (size: number) => {
    pagination.pageSize = size;
    fetchNovels();
  };
  
  // 当前页变化
  const handleCurrentChange = (page: number) => {
    pagination.page = page;
    fetchNovels();
  };
  
  // 获取状态标签类型
  const getStatusType = (status: STATUS) => {
    return {
      [STATUS.PENDING]: '等待中',
      [STATUS.APPROVED]: '通过',
      [STATUS.REJECTED]: '拒绝'
    }[status];
  };
  
  onMounted(() => {
    fetchNovels();
  });
  </script>
  
  <style scoped>
  .novel_review {
    padding: 20px;
    background-color: #f5f7fa;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  }
  
  .el-pagination {
    margin-top: 20px;
    text-align: right;
  }
  </style>