# MCP UI Expo Tamagui Server - Hướng Dẫn Sử Dụng

🎨 **Server MCP tự động tạo UI components cho Expo + Tamagui với AI Gemini**

## 🚀 Cài Đặt & Chạy

### 1. Local Development
```bash
# Build project
npm run build

# Chạy server MCP
node build/index.js

# Test tools
./test-mcp-tools.sh
```

### 2. Docker Container
```bash
# Build Docker image
./docker-build.sh

# Chạy container
docker-compose up

# Test Docker
./test-docker.sh
```

### 3. Claude Desktop Integration

Thêm vào file `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "mcp-ui-expo-tamagui": {
      "command": "node",
      "args": ["/path/to/mcp-ui-expo-tamagui/build/index.js"],
      "env": {
        "GEMINI_API_KEY": "your-gemini-api-key"
      }
    }
  }
}
```

## 🛠️ MCP Tools Có Sẵn

### 1. `generate_ui_component`
**Tạo UI component tự động với AI**

**Parameters:**
- `name` (string): Tên component
- `description` (string): Mô tả chi tiết component
- `props` (array): Danh sách props
- `styling` (object): Cấu hình style
- `platform` (string): 'expo' hoặc 'react-native'

**Example:**
```typescript
// Claude sẽ gọi tool này khi bạn hỏi:
// "Tạo một Button component với props title, onPress, variant"

{
  "name": "CustomButton",
  "description": "A reusable button component with multiple variants",
  "props": [
    { "name": "title", "type": "string", "required": true },
    { "name": "onPress", "type": "function", "required": true },
    { "name": "variant", "type": "primary | secondary | outline", "required": false }
  ],
  "styling": {
    "theme": "light",
    "colors": ["blue", "white"],
    "responsive": true
  },
  "platform": "expo"
}
```

### 2. `search_expo_docs`
**Tìm kiếm tài liệu Expo**

**Parameters:**
- `query` (string): Từ khóa tìm kiếm

**Example:**
```javascript
// Tự động được gọi khi bạn hỏi về Expo
searchExpoDocs({ query: "navigation stack" })
```

### 3. `search_tamagui_docs`
**Tìm kiếm tài liệu Tamagui**

**Parameters:**
- `query` (string): Từ khóa tìm kiếm

**Example:**
```javascript
// Tự động được gọi khi bạn hỏi về Tamagui
searchTamaguiDocs({ query: "Button props" })
```

### 4. `get_component_suggestions`
**Gợi ý components phù hợp**

**Parameters:**
- `context` (string): Ngữ cảnh sử dụng
- `requirements` (array): Yêu cầu chức năng

**Example:**
```javascript
getComponentSuggestions({
  context: "e-commerce app product list",
  requirements: ["card layout", "image", "price", "add to cart"]
})
```

### 5. `optimize_component`
**Tối ưu hóa code component**

**Parameters:**
- `code` (string): Code cần tối ưu
- `optimizationType` (string): Loại tối ưu (performance/bundle-size/accessibility)

**Example:**
```javascript
optimizeComponent({
  code: "const MyComponent = () => { /* your code */ }",
  optimizationType: "performance"
})
```

### 6. `create_theme_config`
**Tạo cấu hình theme**

**Parameters:**
- `colorScheme` (string): 'light' hoặc 'dark'
- `primaryColors` (array): Màu chủ đạo
- `components` (array): Components cần theme

**Example:**
```javascript
createThemeConfig({
  colorScheme: "light",
  primaryColors: ["#007AFF", "#34C759"],
  components: ["Button", "Card", "Input"]
})
```

## 💬 Cách Sử Dụng Với Claude

### 1. Tạo Component Mới
```
"Tạo một Card component cho app tin tức với props: title, content, image, publishDate"
```

### 2. Tìm Kiếm Docs
```
"Làm sao để implement navigation trong Expo?"
"Tamagui Button có những props gì?"
```

### 3. Gợi Ý Components
```
"Gợi ý components cho màn hình profile user"
"Cần components gì cho form đăng ký?"
```

### 4. Tối Ưu Code
```
"Tối ưu component này cho performance:
const MyComponent = () => { /* your code */ }"
```

### 5. Tạo Theme
```
"Tạo theme dark mode cho app với màu chủ đạo là purple và orange"
```

## 🎯 Use Cases Thực Tế

### E-commerce App
```
"Tạo ProductCard component với:
- Hình ảnh sản phẩm
- Tên và giá
- Nút thêm vào giỏ hàng
- Rating stars
- Sale badge"
```

### Social Media App
```
"Tạo PostCard component với:
- Avatar và tên user
- Nội dung post
- Hình ảnh/video
- Like, comment, share buttons
- Timestamp"
```

### News App
```
"Tạo NewsCard component responsive với:
- Featured image
- Category badge
- Headline
- Summary
- Author và publish date"
```

## 🔧 Troubleshooting

### Lỗi API Key
```bash
export GEMINI_API_KEY=your-api-key
node build/index.js
```

### Lỗi Build
```bash
npm run clean
npm install
npm run build
```

### Test Lỗi
```bash
./test-mcp-tools.sh
# Xem log chi tiết trong terminal
```

## 📊 Performance Tips

1. **Cache Docs**: Server tự động cache kết quả tìm kiếm docs
2. **Batch Requests**: Gộp nhiều yêu cầu tạo component
3. **Type Safety**: Sử dụng TypeScript cho better DX
4. **Error Handling**: Built-in error boundary và retry logic

## 🎨 Examples Generated

Server này có thể tạo ra:
- ✅ Button variants (primary, secondary, outline, ghost)
- ✅ Card layouts (product, news, profile, stats)
- ✅ Form components (Input, Select, Checkbox, DatePicker)
- ✅ Navigation components (Tab, Drawer, Stack)
- ✅ List components (FlatList, SectionList)
- ✅ Modal và Overlay components
- ✅ Animation components với Reanimated
- ✅ Theme configurations
- ✅ Responsive layouts
- ✅ Accessibility support

**Happy Coding! 🚀✨**
