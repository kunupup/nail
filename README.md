# 智甲星选 - AI美甲智能推荐与虚拟试戴平台

一款面向美甲爱好者的移动端应用，提供AI智能风格测试、个性化美甲推荐、虚拟试戴等功能。

## 项目结构

```
nail/
├── index.html              # 入口页面
├── welcome.html            # 欢迎页
├── questionnaire.html      # 美甲风格测试问卷
├── results.html            # 测试结果页
├── feed.html               # 首页信息流
├── ai-tryon.html           # AI试戴页
├── tryon-result.html       # 试戴结果页
├── nearby.html             # 附近好店
├── profile.html            # 个人中心
├── favorites.html          # 我的收藏
├── history.html            # 试戴历史
├── styles.css              # 全局样式
└── js/
    ├── app.js              # 核心逻辑（状态管理、工具函数）
    ├── store.js            # 本地存储管理
    └── icon-replacer.js    # 图标替换
```

## 技术栈

- 纯原生 HTML/CSS/JavaScript
- 移动端适配（375px 为基准）
- LocalStorage 数据持久化
- 无框架依赖

---

## 后端接口规范

### 基础信息

- **Base URL**: `https://api.example.com/v1`
- **认证方式**: Bearer Token (JWT)
- **请求格式**: JSON
- **响应格式**: JSON

### 通用响应结构

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

### 错误码

| code | 说明 |
|------|------|
| 0 | 成功 |
| 1001 | 参数错误 |
| 1002 | 未授权 |
| 1003 | 资源不存在 |
| 2001 | 业务逻辑错误 |
| 5000 | 服务器错误 |

---

## 用户模块

### 1. 用户注册/登录

**POST** `/auth/login`

```json
// 请求
{
  "phone": "13800138000",
  "code": "123456"
}

// 响应
{
  "code": 0,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "u_001",
      "phone": "138****8000",
      "nickname": "美甲达人小美",
      "avatar": "https://cdn.example.com/avatars/u_001.jpg",
      "level": 3,
      "levelName": "时尚探索者",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

### 2. 获取用户信息

**GET** `/user/profile`

```json
// 响应
{
  "code": 0,
  "data": {
    "id": "u_001",
    "nickname": "美甲达人小美",
    "avatar": "https://cdn.example.com/avatars/u_001.jpg",
    "level": 3,
    "levelName": "时尚探索者",
    "personalityType": "elegant",
    "personalityName": "优雅女神",
    "stats": {
      "favoritesCount": 28,
      "historyCount": 15,
      "customCount": 6
    }
  }
}
```

### 3. 更新用户信息

**PUT** `/user/profile`

```json
// 请求
{
  "nickname": "新昵称",
  "avatar": "https://cdn.example.com/avatars/new.jpg"
}
```

---

## 问卷模块

### 1. 提交问卷答案

**POST** `/questionnaire/submit`

```json
// 请求
{
  "answers": {
    "style": "elegant",           // 风格: elegant/sweet/cool/minimal
    "occasions": ["daily", "date", "business"],  // 场合（多选，最多3个）
    "color": "purple"             // 色彩偏好
  }
}

// 响应
{
  "code": 0,
  "data": {
    "personality": {
      "type": "elegant",
      "name": "优雅女神",
      "description": "你气质出众，追求精致生活，适合法式、简约风格的美甲",
      "traits": ["精致", "优雅", "气质"]
    },
    "colorPreference": "紫色系",
    "occasions": ["日常通勤", "浪漫约会", "商务场合"],
    "score": 85,
    "recommendedStyles": [
      {
        "id": "s_001",
        "name": "法式优雅",
        "price": 128,
        "likes": 326,
        "imageUrl": "https://cdn.example.com/styles/s_001.jpg",
        "aiReason": "经典法式线条，尽显优雅气质"
      }
    ]
  }
}
```

### 2. 获取用户问卷结果

**GET** `/questionnaire/result`

```json
// 响应
{
  "code": 0,
  "data": {
    "personality": {
      "type": "elegant",
      "name": "优雅女神",
      "description": "你气质出众，追求精致生活，适合法式、简约风格的美甲",
      "traits": ["精致", "优雅", "气质"]
    },
    "colorPreference": "紫色系",
    "occasions": ["日常通勤", "浪漫约会", "商务场合"],
    "score": 85,
    "completedAt": "2024-03-15T14:30:00Z"
  }
}
```

---

## 美甲款式模块

### 1. 获取款式列表

**GET** `/styles?page=1&size=20&category=recommend&sort=popular`

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码，默认1 |
| size | int | 否 | 每页数量，默认20 |
| category | string | 否 | 分类: recommend/french/cat_eye/gradient/minimal/japanese/bridal |
| sort | string | 否 | 排序: popular/newest/price_asc/price_desc |
| keyword | string | 否 | 搜索关键词 |

```json
// 响应
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": "s_001",
        "name": "极光猫眼",
        "price": 128,
        "likes": 326,
        "imageUrl": "https://cdn.example.com/styles/s_001.jpg",
        "thumbnailUrl": "https://cdn.example.com/styles/s_001_thumb.jpg",
        "category": "cat_eye",
        "tags": ["显白", "高级感", "猫咪眼"],
        "isLiked": false,
        "store": {
          "id": "st_001",
          "name": "花漾美甲工作室"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 156,
      "hasMore": true
    }
  }
}
```

### 2. 获取款式详情

**GET** `/styles/{styleId}`

```json
// 响应
{
  "code": 0,
  "data": {
    "id": "s_001",
    "name": "极光猫眼",
    "price": 128,
    "likes": 326,
    "imageUrl": "https://cdn.example.com/styles/s_001.jpg",
    "images": [
      "https://cdn.example.com/styles/s_001_1.jpg",
      "https://cdn.example.com/styles/s_001_2.jpg"
    ],
    "category": "cat_eye",
    "tags": ["显白", "高级感", "猫咪眼"],
    "description": "采用进口猫眼胶，搭配磁铁打造灵动光带效果...",
    "duration": 120,
    "isLiked": false,
    "store": {
      "id": "st_001",
      "name": "花漾美甲工作室",
      "rating": 4.8,
      "distance": "1.2km"
    },
    "relatedStyles": [
      { "id": "s_002", "name": "星空渐变", "thumbnailUrl": "..." }
    ]
  }
}
```

---

## 收藏模块

### 1. 获取收藏列表

**GET** `/favorites?page=1&size=20`

```json
// 响应
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": "f_001",
        "styleId": "s_001",
        "styleName": "极光猫眼",
        "price": 128,
        "thumbnailUrl": "https://cdn.example.com/styles/s_001_thumb.jpg",
        "likedAt": "2024-03-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 28,
      "hasMore": false
    }
  }
}
```

### 2. 添加/取消收藏

**POST** `/favorites/toggle`

```json
// 请求
{
  "styleId": "s_001"
}

// 响应
{
  "code": 0,
  "data": {
    "isLiked": true,
    "favoritesCount": 29
  }
}
```

---

## AI试戴模块

### 1. 上传手部照片

**POST** `/tryon/upload` (multipart/form-data)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| image | file | 是 | 手部照片（JPG/PNG，最大10MB） |
| styleId | string | 否 | 预选款式ID |

```json
// 响应
{
  "code": 0,
  "data": {
    "uploadId": "up_001",
    "imageUrl": "https://cdn.example.com/uploads/up_001.jpg",
    "expiresAt": "2024-03-15T12:00:00Z"
  }
}
```

### 2. 生成试戴效果

**POST** `/tryon/generate`

```json
// 请求
{
  "uploadId": "up_001",
  "styleId": "s_001",
  "customDescription": "想要带闪片的猫眼效果"  // 可选，私人定制描述
}

// 响应
{
  "code": 0,
  "data": {
    "taskId": "task_001",
    "status": "processing",
    "estimatedTime": 30
  }
}
```

### 3. 查询生成状态

**GET** `/tryon/status/{taskId}`

```json
// 响应
{
  "code": 0,
  "data": {
    "taskId": "task_001",
    "status": "completed",  // processing/completed/failed
    "progress": 100,
    "result": {
      "id": "tr_001",
      "beforeImage": "https://cdn.example.com/tryon/tr_001_before.jpg",
      "afterImage": "https://cdn.example.com/tryon/tr_001_after.jpg",
      "styleId": "s_001",
      "styleName": "极光猫眼",
      "gradient": "linear-gradient(135deg,#f3e8ff,#c4b5fd)"
    }
  }
}
```

### 4. 保存试戴结果

**POST** `/tryon/save`

```json
// 请求
{
  "tryonId": "tr_001"
}

// 响应
{
  "code": 0,
  "data": {
    "saved": true,
    "savedImageUrl": "https://cdn.example.com/saved/tr_001.jpg"
  }
}
```

### 5. 获取试戴历史

**GET** `/tryon/history?page=1&size=20`

```json
// 响应
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": "tr_001",
        "styleId": "s_001",
        "styleName": "极光猫眼",
        "thumbnailUrl": "https://cdn.example.com/tryon/tr_001_thumb.jpg",
        "gradient": "linear-gradient(135deg,#f3e8ff,#c4b5fd)",
        "createdAt": "2024-03-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 15,
      "hasMore": false
    }
  }
}
```

### 6. 删除试戴记录

**DELETE** `/tryon/history/{tryonId}`

---

## 门店模块

### 1. 获取门店列表

**GET** `/stores?lat=31.2304&lng=121.4737&radius=5&sort=distance`

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| lat | float | 是 | 用户纬度 |
| lng | float | 是 | 用户经度 |
| radius | int | 否 | 搜索半径(km)，默认5 |
| sort | string | 否 | 排序: distance/rating/price_asc |
| keyword | string | 否 | 搜索关键词 |
| service | string | 否 | 服务类型筛选 |

```json
// 响应
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": "st_001",
        "name": "花漾美甲工作室",
        "tag": "精选",
        "rating": 4.8,
        "reviewCount": 326,
        "distance": 1.2,
        "distanceText": "1.2km",
        "address": "上海市静安区南京西路1266号恒隆广场",
        "price": 128,
        "priceRange": "¥128-388",
        "imageUrl": "https://cdn.example.com/stores/st_001.jpg",
        "location": {
          "lat": 31.2304,
          "lng": 121.4737
        },
        "services": ["美甲", "美睫", "手部护理"],
        "businessHours": "10:00-21:00",
        "phone": "021-12345678"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 45,
      "hasMore": true
    }
  }
}
```

### 2. 获取门店详情

**GET** `/stores/{storeId}`

```json
// 响应
{
  "code": 0,
  "data": {
    "id": "st_001",
    "name": "花漾美甲工作室",
    "rating": 4.8,
    "reviewCount": 326,
    "distance": 1.2,
    "address": "上海市静安区南京西路1266号恒隆广场",
    "images": [
      "https://cdn.example.com/stores/st_001_1.jpg",
      "https://cdn.example.com/stores/st_001_2.jpg"
    ],
    "location": {
      "lat": 31.2304,
      "lng": 121.4737
    },
    "services": [
      {
        "name": "美甲",
        "priceRange": "¥128-388",
        "duration": "60-120分钟"
      }
    ],
    "stylists": [
      {
        "id": "sty_001",
        "name": "小美",
        "title": "高级美甲师",
        "rating": 4.9,
        "avatar": "https://cdn.example.com/stylists/sty_001.jpg"
      }
    ],
    "reviews": [
      {
        "id": "rv_001",
        "userName": "顾客A",
        "rating": 5,
        "content": "效果很好，服务态度也很棒！",
        "createdAt": "2024-03-10T15:30:00Z"
      }
    ]
  }
}
```

### 3. 预约服务

**POST** `/bookings`

```json
// 请求
{
  "storeId": "st_001",
  "styleId": "s_001",
  "stylistId": "sty_001",
  "scheduledAt": "2024-03-20T14:00:00Z",
  "notes": "想要带闪片的效果"
}

// 响应
{
  "code": 0,
  "data": {
    "bookingId": "bk_001",
    "status": "pending",
    "storeName": "花漾美甲工作室",
    "styleName": "极光猫眼",
    "scheduledAt": "2024-03-20T14:00:00Z"
  }
}
```

---

## 消息通知模块

### 1. 获取通知列表

**GET** `/notifications?page=1&size=20`

```json
// 响应
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": "nt_001",
        "type": "booking",  // booking/promotion/system
        "title": "预约提醒",
        "content": "您预约的服务将于明天14:00开始",
        "isRead": false,
        "createdAt": "2024-03-19T10:00:00Z"
      }
    ],
    "unreadCount": 3
  }
}
```

### 2. 标记通知已读

**PUT** `/notifications/{notificationId}/read`

---

## 数据模型

### 用户 (User)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 用户ID |
| phone | string | 手机号（脱敏） |
| nickname | string | 昵称 |
| avatar | string | 头像URL |
| level | int | 等级 |
| levelName | string | 等级名称 |
| personalityType | string | 美甲人格类型 |
| createdAt | datetime | 注册时间 |

### 美甲款式 (Style)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 款式ID |
| name | string | 款式名称 |
| price | int | 价格（分） |
| likes | int | 点赞数 |
| imageUrl | string | 主图URL |
| thumbnailUrl | string | 缩略图URL |
| category | string | 分类 |
| tags | string[] | 标签 |
| description | string | 描述 |
| duration | int | 服务时长（分钟） |

### 门店 (Store)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 门店ID |
| name | string | 门店名称 |
| rating | float | 评分 |
| reviewCount | int | 评价数 |
| distance | float | 距离(km) |
| address | string | 地址 |
| price | int | 起步价 |
| location | object | 经纬度 |
| services | string[] | 服务类型 |

### 试戴记录 (TryOnRecord)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 记录ID |
| styleId | string | 款式ID |
| styleName | string | 款式名称 |
| beforeImage | string | 原图URL |
| afterImage | string | 效果图URL |
| gradient | string | 渐变色值 |
| createdAt | datetime | 创建时间 |

---

## 前端数据状态管理

前端使用 LocalStorage 进行临时数据存储，正式环境需替换为后端接口：

```javascript
// 当前模拟的数据结构
NailApp.store.state = {
  user: {
    name: '美甲达人小美',
    avatar: null
  },
  favorites: [],           // 收藏列表
  tryOnHistory: [],        // 试戴历史
  questionnaireResults: null,  // 问卷结果
  selectedStyle: null,     // 当前选中的款式
  currentLocation: '上海'  // 当前城市
};
```

---

## 运行说明

1. 直接用浏览器打开 `index.html` 或 `welcome.html`
2. 或使用本地服务器：
   ```bash
   # Python
   python -m http.server 8080

   # Node.js
   npx serve .
   ```

3. 访问 `http://localhost:8080`

---

## 注意事项

1. 所有图片URL需支持HTTPS
2. 图片建议使用CDN加速
3. 接口需支持CORS跨域
4. 建议接口响应时间 < 200ms
5. 分页接口需支持流式加载

---

## 联系方式

如有接口对接问题，请联系前端开发团队。
