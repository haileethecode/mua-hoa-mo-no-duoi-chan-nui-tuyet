import {defineField} from 'sanity'

// Ảnh luôn kèm mô tả (alt) và ghi chú quyền dùng ảnh khách.
export const imageField = (name, title, opts = {}) =>
  defineField({
    name, title, type: 'image', options: {hotspot: true}, ...opts,
    fields: [
      defineField({name: 'alt', title: 'Mô tả ảnh (cho người khiếm thị và Google)', type: 'string', validation: r => r.required()}),
      defineField({name: 'consent', title: 'Khách trong ảnh đã đồng ý cho đăng công khai', type: 'boolean', initialValue: false}),
    ],
  })

export const slugField = (source = 'title') =>
  defineField({name: 'slug', title: 'Đường dẫn', type: 'slug', options: {source, maxLength: 80}, validation: r => r.required()})

// Thân bài dạng báo: đoạn văn, tiêu đề nhỏ, trích dẫn, ảnh.
export const bodyField = (name = 'body', title = 'Nội dung') =>
  defineField({
    name, title, type: 'array',
    of: [
      {type: 'block', styles: [{title: 'Đoạn', value: 'normal'}, {title: 'Tiêu đề nhỏ', value: 'h2'}, {title: 'Trích dẫn', value: 'blockquote'}], lists: []},
      {type: 'image', options: {hotspot: true}, fields: [
        {name: 'alt', title: 'Mô tả ảnh', type: 'string', validation: r => r.required()},
        {name: 'wide', title: 'Ảnh tràn rộng', type: 'boolean', initialValue: false},
      ]},
    ],
  })
