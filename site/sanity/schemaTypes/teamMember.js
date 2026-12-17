import {defineType, defineField} from 'sanity'
import {imageField} from './_shared'

// Chỉ hiện ở trang Đội ngũ. Không gắn vào trang tour (đã chốt).
export default defineType({
  name: 'teamMember', title: 'Thành viên đội ngũ', type: 'document',
  fields: [
    defineField({name: 'name', title: 'Tên', type: 'string', validation: r => r.required()}),
    defineField({name: 'role', title: 'Vai trò', type: 'string'}),
    defineField({name: 'line', title: 'Một câu về mình (tuỳ chọn)', type: 'string'}),
    imageField('portrait', 'Ảnh chân dung (dọc 4:5)'),
    defineField({name: 'order', title: 'Thứ tự', type: 'number'}),
  ],
  orderings: [{title: 'Thứ tự', name: 'order', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'name', subtitle: 'role', media: 'portrait'}},
})
