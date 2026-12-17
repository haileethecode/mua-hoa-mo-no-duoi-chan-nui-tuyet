import {defineType, defineField, defineArrayMember} from 'sanity'
import {imageField, slugField} from './_shared'

// Lưu ý đã chốt: KHÔNG có ô tên người thiết kế / HDV trên trang tour.
export default defineType({
  name: 'tour', title: 'Tour', type: 'document',
  groups: [{name: 'main', title: 'Chính', default: true}, {name: 'days', title: 'Lịch trình'}, {name: 'terms', title: 'Điều khoản'}],
  fields: [
    defineField({name: 'name', title: 'Tên tour', type: 'string', group: 'main', validation: r => r.required()}),
    slugField('name'),
    defineField({name: 'region', title: 'Vùng (hiện trên thẻ)', type: 'string', group: 'main'}),
    defineField({name: 'route', title: 'Hành trình (các điểm, cách nhau bằng ·)', type: 'string', group: 'main'}),
    defineField({name: 'titleLines', title: 'Tiêu đề lớn (1–2 dòng ngắn)', type: 'array', of: [{type: 'string'}], validation: r => r.max(2), group: 'main'}),
    defineField({name: 'sub', title: 'Dòng phụ (một câu)', type: 'string', validation: r => r.max(110), group: 'main'}),
    defineField({name: 'days', title: 'Thời gian (vd. 8 ngày 7 đêm)', type: 'string', group: 'main'}),
    defineField({name: 'from', title: 'Khởi hành từ', type: 'string', initialValue: 'Bay từ TP.HCM', group: 'main'}),
    defineField({name: 'price', title: 'Giá hiển thị (để trống = "Liên hệ")', type: 'string', group: 'main'}),
    defineField({name: 'priceNote', title: 'Ghi chú giá', type: 'string', group: 'main'}),
    defineField({name: 'months', title: 'Tháng đi đẹp (dùng cho ô tìm hành trình)', type: 'array', of: [{type: 'number'}], options: {list: Array.from({length: 12}, (_, i) => ({title: `Tháng ${i + 1}`, value: i + 1}))}, group: 'main'}),
    defineField({name: 'difficult', title: 'Điểm đến "khó" (mở đầu bằng nỗi lo của khách)', type: 'boolean', initialValue: false, group: 'main',
      description: 'Chỉ bật cho châu Phi, Nam Cực, Trung Á, Iraq, Pakistan… Các tour khác không dùng cách mở đầu này.'}),
    defineField({name: 'worries', title: 'Nỗi lo & câu trả lời', type: 'array', group: 'main', hidden: ({parent}) => !parent?.difficult,
      of: [defineArrayMember({type: 'object', fields: [{name: 'q', title: 'Nỗi lo', type: 'string'}, {name: 'a', title: 'Câu trả lời ngắn', type: 'text', rows: 2}], preview: {select: {title: 'q'}}})]}),
    imageField('hero', 'Ảnh/khung hình mở đầu', {group: 'main'}),
    defineField({name: 'heroVideo', title: 'Video nền mở đầu (MP4 H.264, không tiếng, 10–20 giây, ≤ 8 MB)', type: 'file', options: {accept: 'video/mp4'}, group: 'main'}),
    imageField('card', 'Ảnh thẻ ở trang chủ', {group: 'main'}),
    defineField({name: 'highlights', title: 'Điểm dừng đáng nhớ', type: 'array', group: 'main',
      of: [defineArrayMember({type: 'object', fields: [{name: 'title', type: 'string', title: 'Tên'}, {name: 'line', type: 'string', title: 'Một dòng'}, imageField('img', 'Ảnh')], preview: {select: {title: 'title', media: 'img'}}})]}),
    defineField({name: 'itinerary', title: 'Lịch trình từng ngày', type: 'array', group: 'days',
      of: [defineArrayMember({type: 'object', fields: [
        {name: 'day', type: 'number', title: 'Ngày'}, {name: 'title', type: 'string', title: 'Tiêu đề'},
        {name: 'text', type: 'text', rows: 3, title: 'Nội dung ngắn'}, {name: 'meals', type: 'string', title: 'Bữa ăn'}, imageField('img', 'Ảnh'),
      ], preview: {select: {title: 'title', subtitle: 'day', media: 'img'}, prepare: ({title, subtitle, media}) => ({title, subtitle: `Ngày ${subtitle}`, media})}})]}),
    defineField({name: 'gallery', title: 'Ảnh đoàn thật', type: 'array', of: [imageField('img', 'Ảnh')], group: 'main'}),
    defineField({name: 'includes', title: 'Giá bao gồm', type: 'array', of: [{type: 'string'}], group: 'terms'}),
    defineField({name: 'excludes', title: 'Không bao gồm', type: 'array', of: [{type: 'string'}], group: 'terms'}),
    defineField({name: 'policies', title: 'Chính sách (đăng ký, thanh toán, hoàn huỷ…)', type: 'array', group: 'terms',
      of: [defineArrayMember({type: 'object', fields: [{name: 'title', type: 'string', title: 'Mục'}, {name: 'items', type: 'array', of: [{type: 'string'}], title: 'Các dòng'}], preview: {select: {title: 'title'}}})]}),
    defineField({name: 'departures', title: 'Ngày khởi hành', type: 'array', group: 'terms',
      description: 'Nhập tay ở đây. Không nối ghi vào sheet lịch khởi hành chung.',
      of: [defineArrayMember({type: 'object', fields: [{name: 'date', type: 'date', title: 'Ngày đi'}, {name: 'status', type: 'string', title: 'Tình trạng', options: {list: ['Còn chỗ', 'Sắp đầy', 'Hết chỗ']}}]})]}),
  ],
  preview: {select: {title: 'name', subtitle: 'days', media: 'card'}},
})
