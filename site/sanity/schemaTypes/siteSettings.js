import {defineType, defineField} from 'sanity'
import {imageField} from './_shared'

// Một tài liệu duy nhất: thông tin chung + nội dung trang chủ.
export default defineType({
  name: 'siteSettings', title: 'Cài đặt chung & trang chủ', type: 'document',
  groups: [{name: 'info', title: 'Thông tin', default: true}, {name: 'home', title: 'Trang chủ'}],
  fields: [
    defineField({name: 'hotline', title: 'Hotline', type: 'string', initialValue: '0917 795 991', group: 'info'}),
    defineField({name: 'zalo', title: 'Link Zalo', type: 'url', group: 'info'}),
    defineField({name: 'email', title: 'Email', type: 'string', initialValue: 'marketing@haytour.com.vn', group: 'info'}),
    defineField({name: 'company', title: 'Tên công ty (đúng giấy phép)', type: 'string', group: 'info'}),
    defineField({name: 'address', title: 'Địa chỉ', type: 'string', group: 'info'}),
    defineField({name: 'facebook', title: 'Fanpage Facebook', type: 'url', group: 'info'}),
    imageField('logo', 'Logo', {group: 'info'}),
    defineField({name: 'heroLines', title: 'Tiêu đề trang chủ (2 dòng ngắn)', type: 'array', of: [{type: 'string'}], validation: r => r.max(2), group: 'home'}),
    defineField({name: 'heroSub', title: 'Dòng phụ', type: 'string', group: 'home'}),
    imageField('heroImage', 'Ảnh nền trang chủ', {group: 'home'}),
    defineField({name: 'heroVideo', title: 'Video nền trang chủ (MP4, không tiếng, ≤ 8 MB)', type: 'file', options: {accept: 'video/mp4'}, group: 'home'}),
    defineField({name: 'letter', title: 'Thư ngỏ người sáng lập', type: 'text', rows: 5, group: 'home'}),
    defineField({name: 'letterSign', title: 'Ký tên', type: 'string', group: 'home'}),
    defineField({name: 'reelsTitle', title: 'Câu dẫn dải video', type: 'string', group: 'home'}),
    defineField({name: 'strip', title: 'Dải ảnh đoàn chạy ngang', type: 'array', of: [imageField('img', 'Ảnh')], group: 'home'}),
  ],
})
