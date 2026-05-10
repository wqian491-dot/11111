# Lumina AI REST API

Base URL: `http://localhost:4000/api`

## 1. 认证模块

### POST `/auth/register`
注册用户

请求体:

```json
{
  "username": "demo",
  "email": "demo@example.com",
  "password": "123456"
}
```

响应:

```json
{
  "message": "注册成功",
  "data": {
    "token": "jwt-token",
    "user": {
      "id": 1,
      "username": "demo",
      "email": "demo@example.com"
    }
  }
}
```

### POST `/auth/login`
账号密码登录，`account` 支持邮箱或用户名。

请求体:

```json
{
  "account": "demo@example.com",
  "password": "123456"
}
```

### GET `/auth/me`
获取当前登录用户信息。

请求头:

```text
Authorization: Bearer <token>
```

## 2. 聊天模块

### POST `/chat/messages`
发送消息并获取 AI 回复。如果不传 `conversationId`，后端会自动创建新会话。

请求体:

```json
{
  "conversationId": 1,
  "message": "帮我写一份产品介绍",
  "model": "gpt-4o-mini"
}
```

响应:

```json
{
  "message": "发送成功",
  "data": {
    "conversationId": 1,
    "assistantMessage": {
      "id": 2,
      "role": "assistant",
      "content": "当然可以，以下是一份产品介绍...",
      "model": "gpt-4o-mini"
    }
  }
}
```

## 3. 历史记录模块

### GET `/conversations`
获取当前用户的历史会话列表。

查询参数:

- `keyword`: 可选，按标题和预览内容搜索

### GET `/conversations/:id`
获取某个会话详情和全部消息。

### DELETE `/conversations/:id`
删除某个会话。

## 4. 通用响应约定

成功:

```json
{
  "message": "ok",
  "data": {}
}
```

失败:

```json
{
  "message": "错误说明"
}
```
