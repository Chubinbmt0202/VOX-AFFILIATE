import { useMemo, useState } from 'react'
import { App as AntdApp, Button, Card, Col, Input, Modal, Row, Select, Space, Statistic, Table, Tag, Typography, Upload, Alert } from 'antd'
import type { TableColumnsType } from 'antd'
import { FileExcelOutlined, SearchOutlined, UploadOutlined, ReloadOutlined, BookmarkOutlined, EyeOutlined, PercentageOutlined } from '@ant-design/icons'
import Papa from 'papaparse'

const { Title, Text } = Typography
type Campaign = { key: string; name: string; category: string; shop: string; base: number; extra: number; total: number; start: string; end: string; status: string; products: number }
const seed: Campaign[] = [
 {key:'1',name:'Shopee Siêu Sale',category:'Tất cả sản phẩm',shop:'Shopee Mall',base:5,extra:15,total:20,start:'01/11/2026',end:'30/11/2026',status:'Đang hoạt động',products:128},
 {key:'2',name:'Flash Sale tháng 11',category:'Điện tử, Gia dụng',shop:'Shopee Mall',base:7,extra:10,total:17,start:'05/11/2026',end:'20/11/2026',status:'Sắp diễn ra',products:64},
 {key:'3',name:'Voucher Xtra',category:'Thời trang, Làm đẹp',shop:'Shop uy tín',base:5,extra:12,total:17,start:'10/11/2026',end:'25/11/2026',status:'Đang hoạt động',products:92},
 {key:'4',name:'Deal Xtra Điện Tử',category:'Điện tử, Phụ kiện',shop:'Shopee Mall',base:6,extra:14,total:20,start:'12/11/2026',end:'28/11/2026',status:'Sắp diễn ra',products:43},
 {key:'5',name:'Siêu Sale Gia Dụng',category:'Gia dụng',shop:'Shopee Mall',base:5,extra:10,total:15,start:'01/10/2026',end:'20/10/2026',status:'Kết thúc',products:37},
]
const statusColor: Record<string,string> = {'Đang hoạt động':'success','Sắp diễn ra':'processing','Kết thúc':'default'}
export function ShopeeXtraCommissionPage() {
 const {message}=AntdApp.useApp()
 const [data,setData]=useState(seed); const [search,setSearch]=useState(''); const [status,setStatus]=useState('all'); const [min,setMin]=useState<number|undefined>(); const [importOpen,setImportOpen]=useState(false); const [saved,setSaved]=useState<string[]>([]); const [detail,setDetail]=useState<Campaign|null>(null)
 const filtered=useMemo(()=>data.filter(c=>(!search||c.name.toLowerCase().includes(search.toLowerCase())||c.shop.toLowerCase().includes(search.toLowerCase()))&&(status==='all'||c.status===status)&&(min===undefined||c.total>=min)),[data,search,status,min])
 const columns:TableColumnsType<Campaign>=[
 {title:'CHIẾN DỊCH',dataIndex:'name',render:(v)=> <Text strong>{v}</Text>},
 {title:'NGÀNH HÀNG',dataIndex:'category'},
 {title:'SHOP',dataIndex:'shop'},
 {title:'HH GỐC',dataIndex:'base',render:v=>v+'%'},
 {title:'HH XTRA',dataIndex:'extra',render:v=><Tag color="orange">+{v}%</Tag>},
 {title:'TỔNG HH',dataIndex:'total',render:v=><Text strong style={{color:'#16a34a'}}>{v}%</Text>},
 {title:'BẮT ĐẦU',dataIndex:'start'},
 {title:'KẾT THÚC',dataIndex:'end'},
 {title:'TRẠNG THÁI',dataIndex:'status',render:v=><Tag color={statusColor[v]}>{v}</Tag>},
 {title:'THAO TÁC',render:(_,r)=><Space><Button type="text" icon={<EyeOutlined/>} onClick={()=>setDetail(r)}/><Button type="text" icon={<BookmarkOutlined style={{color:saved.includes(r.key)?'#ff5e1a':undefined}}/>} onClick={()=>setSaved(s=>s.includes(r.key)?s.filter(k=>k!==r.key):[...s,r.key])}/></Space>}
 ]
 const onFile=(file:any)=>{Papa.parse(file,{header:true,skipEmptyLines:true,complete:(result)=>{const rows=result.data as any[];const mapped=rows.map((r,i)=>({key:'import-'+Date.now()+'-'+i,name:r['Tên chiến dịch']||r['campaign_name']||r.name||'Campaign import',category:r['Ngành hàng']||r.category||'Chưa phân loại',shop:r.Shop||r.shop||'Shopee',base:Number(r['Hoa hồng gốc']||r.base||0),extra:Number(r['Hoa hồng Xtra']||r.extra||0),total:Number(r['Tổng hoa hồng']||r.total||Number(r['Hoa hồng gốc']||r.base||0)+Number(r['Hoa hồng Xtra']||r.extra||0)),start:r['Ngày bắt đầu']||r.start||'-',end:r['Ngày kết thúc']||r.end||'-',status:r['Trạng thái']||r.status||'Đang hoạt động',products:Number(r['Số sản phẩm']||r.products||0)}));setData(old=>[...mapped,...old]);message.success('Đã đọc '+mapped.length+' dòng CSV (demo)');setImportOpen(false)}});return false}
 return <div style={{display:'flex',flexDirection:'column',gap:16}}>
 <Row justify="space-between" align="middle" gutter={[12,12]}><Col><Title level={4} style={{margin:0}}>Săn Deal & Hoa hồng Xtra</Title><Text type="secondary">Quản lý chiến dịch hoa hồng bổ sung Shopee</Text></Col><Col><Button type="primary" icon={<UploadOutlined/>} onClick={()=>setImportOpen(true)}>Import Excel/CSV</Button></Col></Row>
 <Row gutter={[12,12]}><Col xs={24} sm={12} xl={6}><Card><Statistic title="Chiến dịch" value={data.length}/></Card></Col><Col xs={24} sm={12} xl={6}><Card><Statistic title="Đang hoạt động" value={data.filter(x=>x.status==='Đang hoạt động').length}/></Card></Col><Col xs={24} sm={12} xl={6}><Card><Statistic title="Hoa hồng Xtra TB" value={data.length?data.reduce((a,c)=>a+c.extra,0)/data.length:0} precision={1} suffix="%"/></Card></Col><Col xs={24} sm={12} xl={6}><Card><Statistic title="Hoa hồng cao nhất" value={Math.max(0,...data.map(x=>x.total))} suffix="%"/></Card></Col></Row>
 <Card title={<Space><PercentageOutlined style={{color:'#ff5e1a'}}/> Bộ lọc</Space>}><Row gutter={[8,8]}><Col xs={24} md={8}><Input value={search} onChange={e=>setSearch(e.target.value)} prefix={<SearchOutlined/>} placeholder="Tìm chiến dịch / shop"/></Col><Col xs={12} md={6}><Select style={{width:'100%'}} value={status} onChange={setStatus} options={[{value:'all',label:'Tất cả trạng thái'},{value:'Đang hoạt động',label:'Đang hoạt động'},{value:'Sắp diễn ra',label:'Sắp diễn ra'},{value:'Kết thúc',label:'Kết thúc'}]}/></Col><Col xs={12} md={6}><Select allowClear placeholder="Tổng hoa hồng từ" value={min} onChange={setMin} style={{width:'100%'}} options={[10,15,17,20].map(x=>({value:x,label:'Từ '+x+'%'}))}/></Col><Col><Button icon={<ReloadOutlined/>} onClick={()=>{setSearch('');setStatus('all');setMin(undefined)}}>Đặt lại</Button></Col></Row></Card>
 <Card title="Danh sách chiến dịch"><Table rowKey="key" columns={columns} dataSource={filtered} scroll={{x:1000}} pagination={{pageSize:8}}/></Card>
 <Modal title="Import dữ liệu chiến dịch" open={importOpen} onCancel={()=>setImportOpen(false)} footer={<Button onClick={()=>setImportOpen(false)}>Đóng</Button>}><Alert type="info" showIcon style={{marginBottom:12}} message="Demo hỗ trợ CSV có header" description="Đọc các cột Tên chiến dịch, Ngành hàng, Shop, Hoa hồng gốc, Hoa hồng Xtra, Tổng hoa hồng, Ngày bắt đầu, Ngày kết thúc, Trạng thái. Excel .xlsx cần bổ sung thư viện đọc workbook."/><Upload.Dragger accept=".csv" beforeUpload={onFile} showUploadList={false}><p><FileExcelOutlined style={{fontSize:32,color:'#16a34a'}}/></p><p>Chọn hoặc kéo file CSV vào đây</p></Upload.Dragger></Modal>
 <Modal title="Chi tiết chiến dịch" open={!!detail} onCancel={()=>setDetail(null)} footer={<Button onClick={()=>setDetail(null)}>Đóng</Button>}>{detail&&<Row gutter={[12,12]}><Col span={24}><Title level={5}>{detail.name}</Title></Col><Col span={8}><Statistic title="HH gốc" value={detail.base} suffix="%"/></Col><Col span={8}><Statistic title="HH Xtra" value={detail.extra} prefix="+" suffix="%"/></Col><Col span={8}><Statistic title="Tổng HH" value={detail.total} suffix="%"/></Col><Col span={24}><Text>{detail.category} · {detail.shop} · {detail.start} – {detail.end}</Text></Col></Row>}</Modal>
 </div>
}
