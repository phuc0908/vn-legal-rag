import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Icon from '../components/Icon'
import { getLawStats } from '../services/api'
import '../styles/HomePage.css'

const CATEGORIES = [
 ['scales', 'Hình sự', 'Tội phạm & hình phạt', 'bộ luật hình sự'],
 ['file', 'Dân sự', 'Quyền & nghĩa vụ dân sự', 'bộ luật dân sự'],
 ['briefcase', 'Lao động', 'Việc làm & hợp đồng', 'bộ luật lao động'],
 ['building', 'Doanh nghiệp', 'Thành lập & kinh doanh', 'luật doanh nghiệp'],
 ['home', 'Đất đai', 'Nhà ở & quyền sử dụng đất', 'luật đất đai'],
 ['people', 'Hôn nhân & gia đình', 'Kết hôn, ly hôn & thừa kế', 'luật hôn nhân gia đình'],
 ['car', 'Giao thông', 'Quy định & xử phạt', 'luật giao thông đường bộ'],
 ['book', 'Hành chính', 'Thủ tục & quản lý nhà nước', 'luật hành chính'],
]
const QUESTIONS = ['Quy định về hợp đồng lao động', 'Thủ tục đăng ký kết hôn', 'Quyền và nghĩa vụ của người thuê nhà', 'Điều kiện thành lập công ty']
export default function HomePage() {
 const [query, setQuery] = useState('')
 const [stats, setStats] = useState(null)
 const [statsFailed, setStatsFailed] = useState(false)
 const [mode, setMode] = useState('search')
 const navigate = useNavigate()
 useEffect(() => {
  let active = true
  getLawStats().then(data => { if (active) setStats(data) }).catch(() => { if (active) setStatsFailed(true) })
  return () => { active = false }
 }, [])
 const search = text => navigate(`/tim-kiem?q=${encodeURIComponent(text)}`)
 const submit = e => {
  e.preventDefault()
  if (query.trim()) navigate(`${mode === 'search' ? '/tim-kiem' : '/tu-van'}?q=${encodeURIComponent(query.trim())}`)
 }
 const count = key => stats?.[key] != null ? Number(stats[key]).toLocaleString('vi-VN') : '—'
 return <div className="home-page">
  <Header />
  <main id="main-content" className="legal-home">
   <section className="legal-hero"><div className="legal-container hero-layout">
    <div className="hero-copy">
     <div className="eyebrow"><span className="eyebrow-line" />TRI THỨC PHÁP LUẬT, TRONG TẦM TAY</div>
     <h1>Hiểu luật để<br /><em>vững bước hơn.</em></h1>
     <p className="hero-description">Tra cứu điều luật, tìm hiểu quyền lợi và giải đáp những câu hỏi pháp lý. Một điểm bắt đầu rõ ràng cho mọi vấn đề của bạn.</p>
     <div className="hero-search-card">
      <div className="search-mode" role="group" aria-label="Hình thức tra cứu">
       <button type="button" aria-pressed={mode === 'search'} className={mode === 'search' ? 'selected' : ''} onClick={() => setMode('search')}><Icon name="search" size={17} />Tra cứu pháp luật</button>
       <button type="button" aria-pressed={mode === 'ai'} className={mode === 'ai' ? 'selected' : ''} onClick={() => setMode('ai')}><Icon name="spark" size={17} />Hỏi trợ lý AI</button>
      </div>
      <form onSubmit={submit}>
       <label className="sr-only" htmlFor="legal-query">{mode === 'search' ? 'Nội dung pháp luật cần tìm' : 'Câu hỏi cho trợ lý AI'}</label>
       <div className="legal-search-field"><Icon name="search" size={21} /><input id="legal-query" value={query} onChange={e => setQuery(e.target.value)} placeholder={mode === 'search' ? 'Bạn đang cần tìm hiểu điều gì?' : 'Nhập câu hỏi pháp lý của bạn…'} required /><button aria-label={mode === 'search' ? 'Tìm kiếm' : 'Gửi câu hỏi'} disabled={!query.trim()}><Icon name="arrow" size={21} /></button></div>
      </form>
      <p className="search-hint">{mode === 'search' ? 'Tìm theo từ khóa, tên văn bản hoặc câu hỏi của bạn.' : 'Đăng nhập để trò chuyện và lưu lịch sử tư vấn.'}</p>
     </div>
     <div className="hero-suggestions"><span>Gợi ý:</span>{['Hợp đồng lao động', 'Luật Đất đai', 'Thừa kế tài sản'].map(q => <button key={q} onClick={() => search(q)}>{q}</button>)}</div>
     <div className="hero-trust"><Icon name="shield" size={17} /><span>Tra cứu có nguồn · Giải thích dễ hiểu · Tiếp cận mọi lúc</span></div>
    </div>
    <div className="legal-illustration" aria-hidden="true">
     <div className="illustration-label">LEX · JUSTITIA · VERITAS</div>
     <div className="justice-orbit orbit-one" /><div className="justice-orbit orbit-two" />
     <svg className="justice-art" viewBox="0 0 440 400" fill="none">
      <circle cx="220" cy="170" r="126" stroke="currentColor" strokeOpacity=".18"/>
      <path d="M220 67v229M156 302h128M143 314h154M175 291h90M220 95l-119 27m119-27 119 27" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="220" cy="88" r="9" fill="currentColor"/>
      <path d="m105 124-47 100h94l-47-100Zm230 0-47 100h94l-47-100Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M58 224a47 34 0 0 0 94 0H58Zm230 0a47 34 0 0 0 94 0h-94Z" fill="currentColor" fillOpacity=".15" stroke="currentColor" strokeWidth="2"/>
      <path d="M126 341h188l-16 24H110l16-24Z" fill="currentColor" fillOpacity=".12" stroke="currentColor"/>
      <path d="M133 329h188l-7 12H126l7-12Z" stroke="currentColor"/>
      <path d="M144 365v11h165m-180-24h170" stroke="currentColor" strokeOpacity=".5"/>
     </svg>
     <div className="illustration-caption"><span>01 / NỀN TẢNG PHÁP LÝ</span><p>Công bằng từ sự thấu hiểu.</p></div>
     <div className="source-note"><Icon name="book" size={22} /><div><strong>Hệ thống Pháp điển</strong><span>Khám phá văn bản theo chủ đề</span></div><Icon name="check" size={18} /></div>
    </div>
   </div></section>
   <section className="legal-stats legal-container" aria-label="Tổng quan dữ liệu">
    <div className="stats-intro"><Icon name="building" size={27} /><span>Kho tri thức<br /><strong>pháp luật Việt Nam</strong></span></div>
    {[['chude', 'Chủ đề pháp luật'], ['demuc', 'Đề mục'], ['dieu', 'Điều luật']].map(([key, label]) => <div className="legal-stat" key={key}><strong>{count(key)}</strong><span>{label}</span></div>)}
    <div className="legal-stat"><strong>24<span>/</span>7</strong><span>Sẵn sàng tra cứu</span></div>
    {statsFailed && <p className="stats-unavailable" role="status">Số liệu hiện chưa khả dụng.</p>}
   </section>
   <section className="legal-container practice-section">
    <div className="legal-section-heading"><div><div className="eyebrow">KHÁM PHÁ THEO CHỦ ĐỀ</div><h2>Vấn đề của bạn thuộc lĩnh vực nào?</h2><p>Tìm đúng thông tin, bắt đầu từ lĩnh vực bạn quan tâm.</p></div><Link className="text-link" to="/phap-dien">Toàn bộ Pháp điển <Icon name="arrow" size={18} /></Link></div>
    <div className="practice-grid">{CATEGORIES.map(([icon, label, description, q], i) => <button className="practice-card" key={label} onClick={() => search(q)}><span className="practice-top"><Icon name={icon} size={27} /><span>0{i + 1}</span></span><strong>{label}</strong><span className="practice-description">{description}</span><Icon className="practice-arrow" name="arrow" size={19} /></button>)}</div>
   </section>
   <section className="legal-container tools-section">
    <div className="assistant-panel"><div className="eyebrow"><Icon name="spark" size={17} />TRỢ LÝ PHÁP LÝ AI</div><h2>Điều luật phức tạp.<br />Lời giải thích dễ hiểu.</h2><p>Đặt câu hỏi bằng ngôn ngữ của bạn. Trợ lý AI giúp tổng hợp thông tin và dẫn nguồn điều luật để bạn tìm hiểu sâu hơn.</p><Link className="legal-button gold-button" to="/tu-van">Bắt đầu cuộc trò chuyện <Icon name="arrow" size={18} /></Link><span className="assistant-footnote">Thông tin tham khảo, không thay thế tư vấn từ luật sư.</span></div>
    <div className="codex-panel"><div className="codex-top"><span className="codex-icon"><Icon name="book" size={28} /></span><span className="small-label">THƯ VIỆN PHÁP LUẬT</span></div><h2>Đọc luật theo<br />một hệ thống rõ ràng.</h2><p>Duyệt Pháp điển theo cấu trúc phân cấp, từ bức tranh tổng thể đến từng điều luật cụ thể.</p><div className="codex-steps">{['Chủ đề', 'Đề mục', 'Chương', 'Điều luật'].map((s, i) => <React.Fragment key={s}><span>{s}</span>{i < 3 && <Icon name="arrow" size={14} />}</React.Fragment>)}</div><Link className="text-link" to="/phap-dien">Khám phá Pháp điển <Icon name="arrow" size={18} /></Link></div>
   </section>
   <section className="legal-container popular-section"><div className="popular-intro"><div className="eyebrow">GẦN GŨI VỚI ĐỜI SỐNG</div><h2>Những câu hỏi <br />thường gặp.</h2><p>Mỗi câu hỏi là một bước <br />để hiểu rõ quyền lợi của bạn.</p></div><div className="popular-list">{QUESTIONS.map((q, i) => <button key={q} onClick={() => search(q)}><span>0{i + 1}</span><strong>{q}</strong><Icon name="arrow" size={19} /></button>)}</div></section>
   <section className="legal-container home-bottom"><Icon name="scales" size={24} /><p>Pháp luật dễ tiếp cận hơn.<br /><strong>Quyết định của bạn vững vàng hơn.</strong></p><Link to="/tim-kiem" className="legal-button navy-button">Tra cứu ngay <Icon name="arrow" size={18} /></Link></section>
  </main>
  <Footer />
 </div>
}
