import {defineType, defineField, defineArrayMember} from 'sanity'
import {imageField, slugField} from './_shared'

export default defineType({
  name: 'visaGuide', title: 'Trang visa', type: 'document',
  fields: [
    defineField({name: 'country', title: 'Quốc gia', type: 'string', validation: r => r.required()}),
    slugField('country'),
    defineField({name: 'titleLines', title: 'Tiêu đề lớn', type: 'array', of: [{type: 'string'}], validation: r => r.max(2)}),
    defineField({name: 'sub', title: 'Dòng phụ', type: 'string'}),
    imageField('hero', 'Ảnh mở đầu'),
    defineField({name: 'facts', title: 'Thông tin nhanh', type: 'array', of: [defineArrayMember({type: 'object', fields: [{name: 'k', type: 'string', title: 'Nhãn'}, {name: 'v', type: 'string', title: 'Giá trị'}], preview: {select: {title: 'k', subtitle: 'v'}}})]}),
    defineField({name: 'kinds', title: 'Loại visa', type: 'array', of: [defineArrayMember({type: 'object', fields: [{name: 'tag', type: 'string', title: 'Nhãn nhỏ'}, {name: 'title', type: 'string', title: 'Tên'}, {name: 'text', type: 'text', rows: 2, title: 'Mô tả'}]})]}),
    defineField({name: 'docs', title: 'Hồ sơ cần chuẩn bị', type: 'array', of: [defineArrayMember({type: 'object', fields: [{name: 'title', type: 'string', title: 'Giấy tờ'}, {name: 'text', type: 'string', title: 'Ghi chú'}]})]}),
    defineField({name: 'steps', title: 'Các bước', type: 'array', of: [defineArrayMember({type: 'object', fields: [{name: 'title', type: 'string', title: 'Bước'}, {name: 'text', type: 'string', title: 'Mô tả'}]})]}),
    defineField({name: 'faq', title: 'Hỏi đáp', type: 'array', of: [defineArrayMember({type: 'object', fields: [{name: 'q', type: 'string', title: 'Câu hỏi'}, {name: 'a', type: 'text', rows: 3, title: 'Trả lời'}], preview: {select: {title: 'q'}}})]}),
    defineField({name: 'checkedAt', title: 'Ngày phòng visa kiểm tra lại thông tin', type: 'date', validation: r => r.required()}),
  ],
  preview: {select: {title: 'country', media: 'hero'}},
})
