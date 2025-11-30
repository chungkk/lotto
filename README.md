# German Lotto Analysis Tool

Ứng dụng phân tích kết quả xổ số Đức với AI, hỗ trợ Lotto 6aus49, Eurojackpot và Keno.

## Tính năng

- **Thu thập dữ liệu tự động**: Web scraping kết quả từ các trang chính thức
- **Phân tích thống kê**:
  - Phân tích tần suất xuất hiện số
  - Xác định số nóng/lạnh
  - Phân tích patterns (số liên tiếp, chẵn/lẻ, phân bố theo khoảng)
- **AI-powered insights**: Sử dụng OpenAI GPT-4 để phân tích sâu và đưa ra gợi ý
- **Giao diện đẹp**: Dashboard hiện đại với Tailwind CSS
- **3 loại lotto**:
  - Lotto 6aus49: 6 số (1-49) + 1 super number (0-9)
  - Eurojackpot: 5 số chính (1-50) + 2 euro numbers (1-12)
  - Keno: 20 số (1-70) + plus5

## Công nghệ sử dụng

- **Frontend/Backend**: Next.js 15 (App Router)
- **Database**: MongoDB với Mongoose
- **AI**: OpenAI GPT-4 Turbo
- **Web Scraping**: Axios + Cheerio
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Cài đặt

### Yêu cầu

- Node.js 18+
- MongoDB (local hoặc cloud)
- OpenAI API key

### Bước 1: Cài đặt dependencies

```bash
npm install
```

### Bước 2: Cấu hình môi trường

Tạo file `.env.local` và thêm:

```env
MONGODB_URI=mongodb://localhost:27017/lotto-analysis
OPENAI_API_KEY=your-openai-api-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Lưu ý**:
- Thay `your-openai-api-key-here` bằng API key thực của bạn
- Nếu dùng MongoDB Cloud (Atlas), thay URI tương ứng

### Bước 3: Khởi động MongoDB (nếu dùng local)

```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

### Bước 4: Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000)

## Sử dụng

### 1. Cập nhật dữ liệu

- Click vào tab "Data Management" bên phải
- Click nút "Update Data" để scrape dữ liệu mới nhất
- Chờ quá trình hoàn tất

### 2. Phân tích và nhận gợi ý

- Chọn loại lotto (Lotto 6aus49, Eurojackpot, hoặc Keno)
- Click "Analyze & Get Suggestions"
- Xem kết quả phân tích và số được gợi ý

### 3. Xem insights

Kết quả bao gồm:
- **Suggested Numbers**: Số được AI gợi ý dựa trên phân tích
- **AI Insights**: Phân tích chi tiết từ GPT-4
- **Hot Numbers**: 10 số xuất hiện nhiều nhất
- **Cold Numbers**: 10 số xuất hiện ít nhất
- **Pattern Analysis**: Phân tích patterns (số liên tiếp, chẵn/lẻ, phân bố)
- **Frequency Table**: Bảng tần suất chi tiết

## API Endpoints

### Scraping

- `POST /api/scrape/lotto-6aus49` - Scrape dữ liệu Lotto 6aus49
- `POST /api/scrape/eurojackpot` - Scrape dữ liệu Eurojackpot
- `POST /api/scrape/keno` - Scrape dữ liệu Keno

### Lấy dữ liệu

- `GET /api/scrape/lotto-6aus49?limit=50` - Lấy 50 kết quả gần nhất
- `GET /api/scrape/eurojackpot?limit=50`
- `GET /api/scrape/keno?limit=50`

### Phân tích

```bash
POST /api/analyze
Content-Type: application/json

{
  "lottoType": "lotto-6aus49",
  "numberOfDraws": 100
}
```

## Cấu trúc dự án

```
lotto/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts       # API phân tích
│   │   └── scrape/
│   │       ├── lotto-6aus49/route.ts
│   │       ├── eurojackpot/route.ts
│   │       └── keno/route.ts
│   ├── components/
│   │   ├── LottoSelector.tsx      # Chọn loại lotto
│   │   ├── AnalysisResult.tsx     # Hiển thị kết quả
│   │   └── DataManager.tsx        # Quản lý dữ liệu
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                   # Trang chủ
├── lib/
│   ├── mongodb.ts                 # MongoDB connection
│   ├── openai.ts                  # OpenAI service
│   └── analysis.ts                # Các hàm phân tích
├── models/
│   ├── Lotto6aus49.ts            # Mongoose model
│   ├── Eurojackpot.ts
│   └── Keno.ts
├── types/
│   └── index.ts                   # TypeScript types
└── package.json
```

## Lưu ý quan trọng

### Web Scraping

Code scraping hiện tại là **placeholder**. Bạn cần:

1. Inspect các trang web chính thức:
   - https://www.lotto.de/lotto-6aus49/zahlen-quoten
   - https://www.eurojackpot.de/eurojackpot/zahlen-quoten
   - https://www.lotto.de/keno/zahlen-quoten

2. Cập nhật CSS selectors trong các file:
   - [app/api/scrape/lotto-6aus49/route.ts](app/api/scrape/lotto-6aus49/route.ts)
   - [app/api/scrape/eurojackpot/route.ts](app/api/scrape/eurojackpot/route.ts)
   - [app/api/scrape/keno/route.ts](app/api/scrape/keno/route.ts)

3. Test scraping với dữ liệu thực

### Disclaimer

**Lưu ý**: Kết quả xổ số hoàn toàn ngẫu nhiên. Công cụ này chỉ cung cấp phân tích thống kê và không đảm bảo khả năng trúng thưởng. Chơi có trách nhiệm!

## Development

### Build cho production

```bash
npm run build
npm start
```

### Lint code

```bash
npm run lint
```

## Mở rộng

### Thêm loại lotto mới

1. Tạo model trong `models/`
2. Thêm type trong `types/index.ts`
3. Tạo API scrape trong `app/api/scrape/`
4. Cập nhật UI trong `app/components/`

### Tùy chỉnh phân tích

Chỉnh sửa hàm trong [lib/analysis.ts](lib/analysis.ts) để thêm logic phân tích mới.

### Tùy chỉnh AI prompts

Chỉnh sửa prompt trong [lib/openai.ts](lib/openai.ts) để thay đổi cách AI phân tích.

## License

MIT

## Đóng góp

Pull requests được chào đón! Đối với thay đổi lớn, vui lòng mở issue trước để thảo luận.
