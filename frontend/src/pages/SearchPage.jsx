import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Icon from '../components/Icon'
import { searchLaw } from '../services/api'
import '../styles/SearchPage.css'

const SUGGESTIONS = ['Hợp đồng lao động', 'Quyền sử dụng đất', 'Kết hôn', 'Thành lập doanh nghiệp', 'Thừa kế', 'Giao thông']
const textPreview = text => (text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
export default function SearchPage() {
 const [params] = useSearchParams()
 const navigate = useNavigate()
 const query = params.get('q') || ''
 const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
 const [input, setInput] = useState(query)
 const [result, setResult] = useState(null)
 const [loading, setLoading] = useState(false)
 const [error, setError] = useState('')
 const [retry, setRetry] = useState(0)
 useEffect(() => { setInput(query) }, [query])
 useEffect(() => {
  const controller = new AbortController()
  setResult(null)
  setError('')
  if (!query.trim()) { setLoading(false); return () => controller.abort() }
  setLoading(true)
  searchLaw(query, page, 20, controller.signal)
   .then(data => { if (!controller.signal.aborted) setResult(data) })
   .catch(() => { if (!controller.signal.aborted) setError('Chưa thể kết nối kho Pháp điển. Vui lòng thử lại.') })
   .finally(() => { if (!controller.signal.aborted) setLoading(false) })
  return () => controller.abort()
 }, [query, page, retry])
 const search = (q, nextPage = 1) => navigate(`/tim-kiem?q=${encodeURIComponent(q)}${nextPage > 1 ? `&page=${nextPage}` : ''}`)
 const submit = e => { e.preventDefault(); if (input.trim()) search(input.trim()) }
 return <div className="search-page">
  <Header />
  <main id="main-content" className="search-page-body">
   <div className="search-top-bar"><div className="search-top-inner">
    <form className="search-form" onSubmit={submit} role="search">
     <div className="search-wrap"><span className="s-icon"><Icon name="search" size={20} /></span><label htmlFor="search-query" className="sr-only">Từ khóa tra cứu Pháp điển</label><input id="search-query" value={input} onChange={e => setInput(e.target.value)} placeholder="Nhập từ khóa hoặc tên điều luật…" /><button disabled={!input.trim()}>Tìm kiếm</button></div>
    </form>
    <p className="law-search-note">Tra cứu trực tiếp trong Pháp điển · Không cần đăng nhập hoặc kết nối trợ lý AI</p>
   </div></div>
   <div className="search-content">
    <div className="search-main" aria-busy={loading}>
     {!query && <div className="empty-state"><div className="empty-icon"><Icon name="scales" size={48} /></div><h3>Tra cứu văn bản pháp luật</h3><p>Nhập từ khóa hoặc tên điều luật để tìm trong kho Pháp điển.</p></div>}
     {loading && <div className="result-loading" role="status"><div className="loading-spinner" /><p>Đang tìm trong kho Pháp điển…</p></div>}
     {error && <div className="result-error" role="alert"><p>{error}</p><button onClick={() => setRetry(n => n + 1)}>Thử lại</button></div>}
     {result && !loading && <div className="result-wrap">
      <div className="result-header"><h2>Kết quả tra cứu</h2><span className="result-query">“{query}”</span></div>
      <p className="law-result-count" role="status">{Number(result.total).toLocaleString('vi-VN')} điều luật phù hợp{result.total > 0 && ` · Trang ${result.page}/${result.pages}`}</p>
      {result.total === 0 && <div className="empty-state"><h3>Chưa tìm thấy điều luật</h3><p>Thử từ khóa ngắn hơn, chẳng hạn “lao động” hoặc “kết hôn”. Bạn cũng có thể duyệt theo chủ đề trong <Link to="/phap-dien">Pháp điển</Link>.</p></div>}
      <div className="law-result-list">{result.results.map(item => <Link key={item.mapc} to={`/phap-dien/dieu/${encodeURIComponent(item.mapc)}`} className="law-result-card">
       <span className="law-result-topic">{item.chude_ten}{item.demuc_ten && ` · ${item.demuc_ten}`}</span>
       <h3>{item.ten}</h3><p>{textPreview(item.noidung_preview)}…</p>
       <span className="law-result-source">{item.vbqppl}</span><span className="text-link">Đọc điều luật <Icon name="arrow" size={16} /></span>
      </Link>)}</div>
      {result.pages > 1 && <nav className="law-pagination" aria-label="Phân trang kết quả"><button disabled={page <= 1} onClick={() => search(query, page - 1)}>Trang trước</button><span>Trang {result.page} / {result.pages}</span><button disabled={page >= result.pages} onClick={() => search(query, page + 1)}>Trang sau</button></nav>}
     </div>}
    </div>
    <aside className="search-sidebar"><div className="sidebar-box"><h4>Từ khóa gợi ý</h4>{SUGGESTIONS.map(q => <button key={q} className="sidebar-link" onClick={() => search(q)}><Icon name="search" size={15} />{q}</button>)}</div>
     <div className="sidebar-box ai-box"><div className="ai-box-icon"><Icon name="spark" size={32} /></div><h4>Cần giải thích chi tiết?</h4><p>Chuyển sang trợ lý AI để đặt câu hỏi. Tính năng này cần máy chủ AI đang hoạt động.</p><Link className="action-btn primary full-width" to={`/tu-van${query ? `?q=${encodeURIComponent(query)}` : ''}`}>Hỏi trợ lý AI</Link></div>
    </aside>
   </div>
  </main>
  <Footer />
 </div>
}
