import DeletePagesTool from '../../components/DeletePagesTool';

export const metadata = {
  title: 'Xóa Trang PDF - Loại Bỏ Trang Không Cần Thiết',
  description: 'Xóa các trang không cần thiết trong file PDF. Chọn trang cần xóa và tải file mới. Miễn phí, xử lý ngay trên trình duyệt.',
};

export default function DeletePagesPage() {
  return <DeletePagesTool />;
}
