<template>
  <div class="anime-container">
    <!-- 搜索表单 -->
    <el-form :inline="true" :model="searchForm" class="anime-search-form">
      <el-form-item label="动画ID">
        <el-input v-model="searchForm.animeId" placeholder="例:1001" clearable></el-input>
      </el-form-item>
      <el-form-item label="动画名称">
        <el-input v-model="searchForm.title" placeholder="例:进击的巨人" clearable></el-input>
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="searchForm.type" placeholder="选择类型" clearable>
          <el-option label="TV动画" value="TV"></el-option>
          <el-option label="剧场版" value="MOVIE"></el-option>
          <el-option label="OVA" value="OVA"></el-option>
          <el-option label="特别篇" value="SPECIAL"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
          <el-option label="连载中" value="ongoing"></el-option>
          <el-option label="已完结" value="completed"></el-option>
          <el-option label="未开播" value="upcoming"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">查询</el-button>
        <el-button type="success" @click="showAddDialog">添加动画</el-button>
      </el-form-item>
    </el-form>

    <!-- 动画列表表格 -->
    <div class="table-container">
      <el-table :data="tableData" border>
        <el-table-column prop="animeId" label="ID" width="80"></el-table-column>
        <el-table-column prop="cover" label="封面" width="100">
          <template v-slot="scope">
            <img :src="scope.row.cover || '/default-cover.png'" 
                 style="width: 60px; height: 80px; object-fit: cover; cursor: pointer" 
                 @click="showEpisodeDialog(scope.row)" />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" ></el-table-column>
        <el-table-column prop="type" label="类型" >
          <template v-slot="scope">
            {{ typeMap[scope.row.type] || scope.row.type }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" >
          <template v-slot="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ statusMap[scope.row.status] || scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="episodeCount" label="集数" ></el-table-column>
        <el-table-column prop="rating" label="评分" ></el-table-column>
        <el-table-column prop="year" label="播出日期" ></el-table-column>
        <el-table-column label="操作" width="208px">
          <template v-slot="scope">
            <el-button type="primary" size="mini" @click="showEditDialog(scope.row)">编辑</el-button>
            <el-button type="info" size="mini" @click="showEpisodeDialog(scope.row)">剧集</el-button>
            <el-button type="danger" size="mini" @click="onDelete(scope.row.animeId)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <el-pagination 
      background 
      @size-change="handleSizeChange" 
      @current-change="handleCurrentChange"
      :current-page="currentPage" 
      :page-sizes="[10, 20, 50, 100]" 
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper" 
      :total="total">
    </el-pagination>

    <!-- 添加/编辑动画弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="animeDialogVisible" width="60%" @close="resetAnimeForm">
      <el-form :model="animeForm" :rules="animeRules" ref="animeForm" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="动画标题" prop="title">
              <el-input v-model="animeForm.title" placeholder="请输入动画标题"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="英文标题" prop="originalTitle">
              <el-input v-model="animeForm.originalTitle" placeholder="请输入英文标题"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="类型" prop="type">
              <el-select v-model="animeForm.type" placeholder="选择类型">
                <el-option label="TV动画" value="TV"></el-option>
                <el-option label="剧场版" value="MOVIE"></el-option>
                <el-option label="OVA" value="OVA"></el-option>
                <el-option label="特别篇" value="SPECIAL"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态" prop="status">
              <el-select v-model="animeForm.status" placeholder="选择状态">
                <el-option label="连载中" value="ongoing"></el-option>
                <el-option label="已完结" value="completed"></el-option>
                <el-option label="未开播" value="upcoming"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="集数" prop="episodeCount">
              <el-input-number v-model="animeForm.episodeCount" :min="1" :max="9999"></el-input-number>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="播出年份" prop="year">
              <el-date-picker 
                v-model="animeForm.year" 
                type="year" 
                placeholder="选择播出年份"
                value-format="yyyy">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制作公司" prop="studio">
              <el-input v-model="animeForm.studio" placeholder="请输入制作公司"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="标签" prop="genres">
          <el-select v-model="animeForm.genres" multiple placeholder="选择标签" style="width: 100%">
            <el-option v-for="genre in genreOptions" :key="genre" :label="genre" :value="genre"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="声优" prop=" characterVoice">
          <el-input v-model="animeForm.characterVoice" type="textarea" :rows="3" placeholder="请输入声优信息，用逗号分隔"></el-input>
        </el-form-item>

        <el-form-item label="简介" prop="description">
          <el-input v-model="animeForm.description" type="textarea" :rows="4" placeholder="请输入动画简介"></el-input>
        </el-form-item>

        <el-form-item label="封面图片">
          <div class="cover-upload-container">
            <el-upload
              class="cover-uploader"
              action="#"
              :show-file-list="false"
              :before-upload="beforeCoverUpload"
              :http-request="handleCoverUpload"
              accept="image/*">
              <img v-if="animeForm.cover" :src="animeForm.cover" class="cover-image">
              <div v-else class="cover-uploader-placeholder">
                <i class="el-icon-plus cover-uploader-icon"></i>
                <div class="upload-text">点击上传封面</div>
              </div>
            </el-upload>
            <div v-if="coverUploadProgress > 0 && coverUploadProgress < 100" class="upload-progress">
              <el-progress :percentage="coverUploadProgress" :show-text="true"></el-progress>
            </div>
          </div>
        </el-form-item>
      </el-form>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="animeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAnimeForm" :loading="submitLoading">确定</el-button>
      </div>
    </el-dialog>

    <!-- 剧集管理弹窗 -->
    <el-dialog title="剧集管理" :visible.sync="episodeDialogVisible" width="80%" @close="resetEpisodeData">
      <div class="episode-header">
        <h3>{{ currentAnime.title }} - 剧集管理</h3>
        <el-button type="primary" @click="showAddEpisodeDialog">添加剧集</el-button>
      </div>
      
      <el-table :data="episodeData" border>
        <el-table-column prop="episodeNumber" label="集数" width="80"></el-table-column>
        <el-table-column prop="title" label="标题" width="200"></el-table-column>
        <el-table-column prop="duration" label="时长(分钟)" width="100"></el-table-column>
        <el-table-column prop="airDate" label="播出日期" width="120"></el-table-column>
        <el-table-column prop="viewCount" label="播放量" width="100"></el-table-column>
        <el-table-column label="视频文件" width="150">
          <template v-slot="scope">
            <el-tag v-if="scope.row.videoUrl" type="success">已上传</el-tag>
            <el-tag v-else type="danger">未上传</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template v-slot="scope">
            <el-button type="primary" size="mini" @click="showEditEpisodeDialog(scope.row)">编辑</el-button>
            <el-button type="success" size="mini" @click="showUploadVideoDialog(scope.row)">上传视频</el-button>
            <el-button type="danger" size="mini" @click="deleteEpisode(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <!-- 添加/编辑剧集弹窗 -->
    <el-dialog :title="episodeDialogTitle" :visible.sync="episodeFormVisible" width="50%">
      <el-form :model="episodeForm" :rules="episodeRules" ref="episodeForm" label-width="100px">
        <el-form-item label="集数" prop="episodeNumber">
          <el-input-number v-model="episodeForm.episodeNumber" :min="1" :max="9999"></el-input-number>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="episodeForm.title" placeholder="请输入剧集标题"></el-input>
        </el-form-item>
        <el-form-item label="时长(分钟)" prop="duration">
          <el-input-number v-model="episodeForm.duration" :min="1" :max="300"></el-input-number>
        </el-form-item>
        <el-form-item label="播出日期" prop="airDate">
          <el-date-picker v-model="episodeForm.airDate" type="date" placeholder="选择播出日期"></el-date-picker>
        </el-form-item>
        <el-form-item label="简介" prop="description">
          <el-input v-model="episodeForm.description" type="textarea" :rows="3" placeholder="请输入剧集简介"></el-input>
        </el-form-item>
      </el-form>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="episodeFormVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEpisodeForm">确定</el-button>
      </div>
    </el-dialog>

    <!-- 视频上传弹窗 -->
    <el-dialog title="上传视频" :visible.sync="videoUploadVisible" width="50%">
      <div class="upload-info">
        <p><strong>剧集：</strong>第{{ currentEpisode.episodeNumber }}集 - {{ currentEpisode.title }}</p>
      </div>
      
      <div class="video-upload-container">
        <el-upload
          class="video-uploader"
          action="#"
          :show-file-list="false"
          :before-upload="beforeVideoUpload"
          :http-request="handleVideoUpload"
          accept="video/*"
          drag>
          <div v-if="!videoUploading && !currentEpisode.videoUrl">
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将视频文件拖到此处，或<em>点击上传</em></div>
            <div class="el-upload__tip">支持mp4/avi/mkv格式，文件大小不超过2GB</div>
          </div>
          <div v-else-if="videoUploading">
            <el-progress :percentage="videoUploadProgress" :show-text="true"></el-progress>
            <p>正在上传视频... {{ formatFileSize(currentUploadSize) }} / {{ formatFileSize(totalUploadSize) }}</p>
          </div>
          <div v-else>
            <i class="el-icon-success" style="color: #67C23A; font-size: 50px;"></i>
            <p>视频已上传成功</p>
          </div>
        </el-upload>
      </div>
      
      <div slot="footer" class="dialog-footer">
        <el-button @click="videoUploadVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { adminRequest } from '@/utils/request';
import axios from 'axios';
/* eslint-disable */
export default {
  name: "VideoController",
  data() {
    return {
      // 搜索表单
      searchForm: {
        animeId: "",
        title: "",
        type: "",
        status: ""
      },
      
      // 表格数据
      tableData: [],
      currentPage: 1,
      pageSize: 20,
      total: 0,
      
      // 弹窗控制
      animeDialogVisible: false,
      episodeDialogVisible: false,
      episodeFormVisible: false,
      videoUploadVisible: false,
      
      // 表单数据
      animeForm: {
        animeId: null,
        title: "",
        originalTitle: "",
        type: "",
        status: "",
        episodeCount: 1,
        year: "",
        studio: "",
        genres: [],
        characterVoice: "",
        description: "",
        cover: ""
      },
      
      episodeForm: {
        id: null,
        animeId: null,
        episodeNumber: 1,
        title: "",
        duration: 24,
        airDate: "",
        description: "",
        videoUrl: ""
      },
      
      // 剧集相关数据
      episodeData: [],
      currentAnime: {},
      currentEpisode: {},
      
      // 上传相关
      coverUploading: false,
      coverUploadProgress: 0,
      videoUploading: false,
      videoUploadProgress: 0,
      currentUploadSize: 0,
      totalUploadSize: 0,
      submitLoading: false,
      hasCover: false,
      
      // 选项数据
      genreOptions: [
        "动作", "冒险", "喜剧", "剧情", "奇幻", "恐怖", "悬疑", "爱情", 
        "科幻", "运动", "超自然", "惊悚", "战争", "历史", "音乐", "校园"
      ],
      
      // 映射数据
      typeMap: {
        'OVA':'OVA', // 原创动画 Original Video Animation
        'Movie':'Movie', // 电影 Movie
        'TV':'TV', // TV动画 Television Animation
        'OAD':'OAD', // 原创动画 Original Animation Distribution
        'Special':'Special', // 特殊动画 Special Animation
      },
      
      statusMap: {
        'ongoing': '连载中',
        'completed': '已完结',
        'upcoming': '未开播'
      },
      
      // 表单验证规则
      animeRules: {
        title: [
          { required: true, message: '请输入动画标题', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '请选择动画类型', trigger: 'change' }
        ],
        status: [
          { required: true, message: '请选择动画状态', trigger: 'change' }
        ],
        episodeCount: [
          { required: true, message: '请输入集数', trigger: 'blur' }
        ]
      },
      
      episodeRules: {
        episodeNumber: [
          { required: true, message: '请输入集数', trigger: 'blur' }
        ],
        title: [
          { required: true, message: '请输入剧集标题', trigger: 'blur' }
        ],
        duration: [
          { required: true, message: '请输入时长', trigger: 'blur' }
        ]
      }
    };
  },
  
  computed: {
    dialogTitle() {
      return this.animeForm.animeId ? '编辑动画' : '添加动画';
    },
    
    episodeDialogTitle() {
      return this.episodeForm.id ? '编辑剧集' : '添加剧集';
    },
    hasActualCover() {
      return !!this.animeForm.cover;
    }
  },
  
  methods: {
// 查询动画列表
async fetchTableData() {
  try {
    const params = {
      page: this.currentPage,
      size: this.pageSize,
      animeId: this.searchForm.animeId ? parseInt(this.searchForm.animeId) : null,
      title: this.searchForm.title || null,
      type: this.searchForm.type || null,
      status: this.searchForm.status || null
    };
    
    // 清除空参数
    Object.keys(params).forEach(key => {
      if (params[key] === null || params[key] === '') {
        delete params[key];
      }
    });
    
    // 获取动画列表
    const response = await adminRequest.get("video/list", { params });
    if (response.data && response.data.code === 1) {
      // 确保 tableData 是数组类型
      const listData = response.data.data?.list || [];
      this.tableData = Array.isArray(listData) ? listData : [];
      this.total = response.data.data?.total || 0;
    } else {
      this.$message.error(response.data?.message || '获取数据失败');
      // 出错时确保 tableData 为数组
      this.tableData = [];
      this.total = 0;
    }
  } catch (error) {
    console.error('获取动画列表失败:', error);
    this.$message.error('获取动画列表失败');
    // 异常时确保 tableData 为数组
    this.tableData = [];
    this.total = 0;
  }
},
    
    // 搜索提交
    onSubmit() {
      this.currentPage = 1;
      this.fetchTableData();
    },
    
    // 分页处理
    handleSizeChange(val) {
      this.pageSize = val;
      this.fetchTableData();
    },
    
    handleCurrentChange(val) {
      this.currentPage = val;
      this.fetchTableData();
    },
    
    // 获取状态标签类型
    getStatusType(status) {
      const statusMap= {
          'ongoing': 'success',
          'completed': 'warning',
          'upcoming': 'info'
      };
      return statusMap[status] || 'info';
    },
    
    // 显示添加动画弹窗
    showAddDialog() {
      this.resetAnimeForm();
      this.animeDialogVisible = true;
    },
    
    // 显示编辑动画弹窗
    showEditDialog(row) {
      this.animeForm = {
        ...row,
        genres: row.genres ? row.genres.split(',') : [],
        year: row.year ? `${row.year}` : ""
      };
      this.animeDialogVisible = true;
    },
    
    // 重置动画表单
    resetAnimeForm() {
      this.animeForm = {
        animeId: null,
        title: "",
        originalTitle: "",
        type: "",
        status: "",
        episodeCount: 1,
        year: "",
        studio: "",
        genres: [],
        characterVoice: "",
        description: "",
        cover: ""
      };
      this.coverUploadProgress = 0;
      this.hasCover = false;  // 重置时也将 hasCover 设为 false
      if (this.$refs.animeForm) {
        this.$refs.animeForm.resetFields();
      }
    },
    
    // 提交动画表单
    async submitAnimeForm() {
      this.$refs.animeForm.validate(async (valid) => {
        if (valid) {
          this.submitLoading = true;
          try {
            const formData = {
              ...this.animeForm,
              genres: this.animeForm.genres.join(','),
              year: this.animeForm.year ? parseInt(this.animeForm.year) : null,
            };
            
            let response;
            if (this.animeForm.animeId) {
              // 编辑
              response = await adminRequest.put(`/video/update/${this.animeForm.animeId}`, formData);

            } else {
              // 新增
              response = await adminRequest.post('/video/add', {
                anime:formData,
                hasCover:this.hasActualCover  
              });

            }
            
            if (response.data && response.data.code === 1) {
              this.$message.success('操作成功');
              setTimeout(() => { 
                this.animeDialogVisible = false;
                this.fetchTableData();
              }, 1000);
            } else {
              this.$message.error(response.data?.message || '操作失败，请重试');
            }
          } catch (error) {
            console.error('提交失败:', error);
            this.$message.error(error.response?.data?.message || '操作失败，请重试');
          } finally {
            this.submitLoading = false;
          }
        }
      });
    },
    
    // 删除动画
    async onDelete(id) {
      this.$confirm('此操作将永久删除该动画, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          const response = await adminRequest.delete(`/video/delete/${id}`);
          if (response.data && response.data.code === 1) {
            this.$message.success('删除成功');
            this.fetchTableData();
          } else {
            this.$message.error(response.data?.message || '删除失败');
          }
        } catch (error) {
          console.error('删除失败:', error);
          this.$message.error('删除失败');
        }
      });
    },
    
    // 封面上传前验证
    beforeCoverUpload(file) {
      const isImage = file.type.startsWith('image/');
      const isLt5M = file.size / 1024 / 1024 < 5;
      
      if (!isImage) {
        this.$message.error('封面只能是图片格式!');
        return false;
      }
      if (!isLt5M) {
        this.$message.error('封面图片大小不能超过 5MB!');
        return false;
      }
      return true;
    },
    
    // 处理封面上传
    async handleCoverUpload(options) {
      const file = options.file;
      
      try {
        this.coverUploading = true;
        this.coverUploadProgress = 0;
        
        // 1. 获取上传凭证
        const tokenResponse = await adminRequest.post('api/upload/token', {
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          uploadType: 'cover'
        });
        
        if (tokenResponse.data.code !== 200) {
          throw new Error(tokenResponse.data.message);
        }
        
        const uploadData = tokenResponse.data.data;
        
        // 2. 直传到腾讯云COS
        const uploadResponse = await axios.put(uploadData.uploadUrl, file, {
          headers: {
            'Content-Type': file.type
          },
          onUploadProgress: (progressEvent) => {
            this.coverUploadProgress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
          }
        });
        
        // 3. 上传成功，设置封面URL
        this.animeForm.cover = uploadData.fileKey;
        this.hasCover = true;
        this.$message.success('封面上传成功');
        
      } catch (error) {
        this.hasCover = false;
        console.error('封面上传失败:', error);
        this.$message.error('封面上传失败: ' + (error.response?.data?.message || error.message));
      } finally {
        this.coverUploading = false;
      }
    },
    
    // 显示剧集管理弹窗
    async showEpisodeDialog(anime) {
      this.currentAnime = anime;
      this.episodeDialogVisible = true;
      await this.fetchEpisodeData(anime.animeId);
    },
    
    // 获取剧集数据
    async fetchEpisodeData(animeId) {
      try {
        // 模拟剧集数据
        this.episodeData = [
          {
            id: 1,
            episodeNumber: 1,
            title: "第一集",
            duration: 24,
            airDate: "2023-01-01",
            viewCount: 1000000,
            videoUrl: ""
          }
        ];
        
        // 实际项目中使用真实API
        // const response = await adminRequest.get(`/anime/${animeId}/episodes`);
        // if (response.data && response.data.data) {
        //   this.episodeData = response.data.data;
        // }
      } catch (error) {
        console.error('获取剧集数据失败:', error);
        this.$message.error('获取剧集数据失败');
        this.episodeData = [];
      }
    },
    
    // 重置剧集数据
    resetEpisodeData() {
      this.episodeData = [];
      this.currentAnime = {};
    },
    
    // 显示添加剧集弹窗
    showAddEpisodeDialog() {
      this.resetEpisodeForm();
      this.episodeForm.animeId = this.currentAnime.animeId;
      this.episodeFormVisible = true;
    },
    
    // 显示编辑剧集弹窗
    showEditEpisodeDialog(episode) {
      this.episodeForm = {
        ...episode,
        airDate: episode.airDate ? new Date(episode.airDate) : null
      };
      this.episodeFormVisible = true;
    },
    
    // 重置剧集表单
    resetEpisodeForm() {
      this.episodeForm = {
        id: null,
        animeId: null,
        episodeNumber: 1,
        title: "",
        duration: 24,
        airDate: "",
        description: "",
        videoUrl: ""
      };
      if (this.$refs.episodeForm) {
        this.$refs.episodeForm.resetFields();
      }
    },
    
    // 提交剧集表单
    async submitEpisodeForm() {
      this.$refs.episodeForm.validate(async (valid) => {
        if (valid) {
          try {
            const formData = {
              ...this.episodeForm,
              airDate: this.episodeForm.airDate ? 
                this.episodeForm.airDate.toISOString().split('T')[0] : null
            };
            
            if (this.episodeForm.id) {
              // 编辑
              await adminRequest.put(`/episode/update/${this.episodeForm.id}`, formData);
              this.$message.success('剧集更新成功');
            } else {
              // 新增
              await adminRequest.post('/episode/add', formData);
              this.$message.success('剧集添加成功');
            }
            
            this.episodeFormVisible = false;
            this.fetchEpisodeData(this.currentAnime.animeId);
          } catch (error) {
            console.error('提交失败:', error);
            this.$message.error('操作失败，请重试');
          }
        }
      });
    },
    
    // 删除剧集
    async deleteEpisode(episodeId) {
      this.$confirm('此操作将永久删除该剧集, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await adminRequest.delete(`/episode/delete/${episodeId}`);
          this.$message.success('删除成功');
          this.fetchEpisodeData(this.currentAnime.animeId);
        } catch (error) {
          console.error('删除失败:', error);
          this.$message.error('删除失败');
        }
      });
    },
    
    // 显示视频上传弹窗
    showUploadVideoDialog(episode) {
      this.currentEpisode = episode;
      this.videoUploadVisible = true;
      this.videoUploading = false;
      this.videoUploadProgress = 0;
    },
    
    // 视频上传前验证
    beforeVideoUpload(file) {
      const isVideo = file.type.startsWith('video/');
      const isLt2G = file.size / 1024 / 1024 / 1024 < 2;
      
      if (!isVideo) {
        this.$message.error('只能上传视频文件!');
        return false;
      }
      if (!isLt2G) {
        this.$message.error('视频文件大小不能超过 2GB!');
        return false;
      }
      
      return true;
    },
    
    // 处理视频上传
    async handleVideoUpload(options) {
      const file = options.file;
      
      try {
        this.videoUploading = true;
        this.videoUploadProgress = 0;
        this.totalUploadSize = file.size;
        this.currentUploadSize = 0;
        
        // 1. 获取上传凭证
        const tokenResponse = await adminRequest.post('/upload/token', {
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          uploadType: 'video'
        });
        
        if (tokenResponse.data.code !== 1) {
          throw new Error(tokenResponse.data.message);
        }
        
        const uploadData = tokenResponse.data.data;
        
        // 2. 直传到腾讯云COS
        const uploadResponse = await axios.put(uploadData.uploadUrl, file, {
          headers: {
            'Content-Type': file.type
          },
          onUploadProgress: (progressEvent) => {
            this.currentUploadSize = progressEvent.loaded;
            this.videoUploadProgress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
          }
        });
        
        // 3. 上传成功，更新剧集视频URL
        await adminRequest.post('/episode/updateVideoUrl', {
          episodeId: this.currentEpisode.id,
          videoUrl: uploadData.accessUrl
        });
        
        this.currentEpisode.videoUrl = uploadData.accessUrl;
        this.$message.success('视频上传成功');
        this.fetchEpisodeData(this.currentAnime.animeId);
        
      } catch (error) {
        console.error('视频上传失败:', error);
        this.$message.error('视频上传失败: ' + (error.response?.data?.message || error.message));
      } finally {
        this.videoUploading = false;
      }
    },
    
    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
  },
  
  mounted() {
    this.fetchTableData();
  }
};
</script>

<style scoped>
.anime-container {
  padding: 20px;
}

.anime-search-form {
  border: 2px solid #832ae347;
  border-radius: 10px;
  background: white;
  margin-bottom: 20px;
  padding: 20px;
}

.anime-search-form .el-form-item {
  margin-right: 20px !important;
}

.table-container {
  margin-bottom: 20px;
  background: white;
  border-radius: 10px;
  padding: 20px;
}

.cover-upload-container {
  position: relative;
}

.cover-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 120px;
  height: 160px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-uploader .el-upload:hover {
  border-color: #409EFF;
}

.cover-uploader-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.cover-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  margin-bottom: 8px;
}

.upload-text {
  font-size: 12px;
  color: #8c939d;
  text-align: center;
}

.cover-image {
  width: 120px;
  height: 160px;
  display: block;
  object-fit: cover;
}

.upload-progress {
  margin-top: 10px;
  width: 200px;
}

.episode-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.episode-header h3 {
  margin: 0;
  color: #333;
}

.video-upload-container {
  margin: 20px 0;
}

.video-uploader .el-upload {
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 100%;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-uploader .el-upload:hover {
  border-color: #409EFF;
}

.upload-info {
  background: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.upload-info p {
  margin: 0;
  color: #606266;
}

.el-upload__text {
  color: #606266;
  font-size: 14px;
  text-align: center;
}

.el-upload__tip {
  font-size: 12px;
  color: #606266;
  margin-top: 7px;
}
</style>
