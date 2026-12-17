import {defineType, defineField} from 'sanity'
import {imageField, slugField, bodyField} from './_shared'

export default defineType({
  name: 'story', title: 'Câu chuyện / bài báo', type: 'document',
  fields: [
    defineField({name: 'title', title: 'Tiêu đề', type: 'string', validation: r => r.required().max(90)}),
    slugField('title'),
    defineField({name: 'kind', title: 'Chuyên mục', type: 'string', options: {list: ['Nhật ký đoàn', 'Cẩm nang', 'Phía sau chuyến đi']}}),
    defineField({name: 'lead', title: 'Sapo (2 câu)', type: 'text', rows: 2, validation: r => r.max(220)}),
    defineField({name: 'date', title: 'Ngày đăng', type: 'date'}),
    defineField({name: 'read', title: 'Phút đọc', type: 'number'}),
    imageField('img', 'Ảnh mở bài'),
    imageField('thumb', 'Ảnh nhỏ (danh sách)'),
    defineField({name: 'tour', title: 'Tour liên quan', type: 'reference', to: [{type: 'tour'}]}),
    bodyField(),
  ],
  orderings: [{title: 'Mới nhất', name: 'dateDesc', by: [{field: 'date', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'kind', media: 'img'}},
})
