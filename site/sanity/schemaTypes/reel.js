import {defineType, defineField} from 'sanity'
import {imageField} from './_shared'

// Dải video dọc ở trang chủ: mỗi thẻ là một chuyến, quay chính đoàn khách.
export default defineType({
  name: 'reel', title: 'Video dọc (trang chủ)', type: 'document',
  fields: [
    defineField({name: 'name', title: 'Tên chuyến', type: 'string', validation: r => r.required()}),
    defineField({name: 'date', title: 'Thời gian chuyến (chữ)', type: 'string'}),
    defineField({name: 'video', title: 'Video dọc 9:16 (MP4 H.264, không tiếng, 10–20 giây, ≤ 8 MB)', type: 'file', options: {accept: 'video/mp4'}}),
    imageField('poster', 'Ảnh bìa (khung đầu của video)'),
    defineField({name: 'tour', title: 'Tour liên quan', type: 'reference', to: [{type: 'tour'}]}),
    defineField({name: 'order', title: 'Thứ tự', type: 'number'}),
  ],
  preview: {select: {title: 'name', subtitle: 'date', media: 'poster'}},
})
