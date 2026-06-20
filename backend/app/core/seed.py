from sqlalchemy.orm import Session
from .. import models

def seed_db(db: Session):
    if db.query(models.Major).count() == 0:
        db.add_all([
            models.Major(name="Công nghệ thông tin", faculty="Viện Kỹ thuật và Công nghệ", code="7480201", category="Kỹ thuật - Công nghệ", admission_groups="A00, A01, D01", score_2023=21.0, score_2024=21.5, quota=120, tuition_per_year=16.5, duration_years=4, description="Đào tạo Kỹ sư phần mềm, Trí tuệ nhân tạo, và Mạng máy tính.", career_prospects="Lập trình viên, Kỹ sư AI, Quản trị mạng"),
            models.Major(name="Sư phạm Toán học", faculty="Viện Sư phạm Tự nhiên", code="7140209", category="Sư phạm", admission_groups="A00, A01", score_2023=26.0, score_2024=26.5, quota=80, tuition_per_year=0, duration_years=4, description="Đào tạo giáo viên dạy Toán trung học phổ thông chất lượng cao.", career_prospects="Giáo viên Toán, Gia sư, Nghiên cứu viên"),
        ])
        db.commit()

    if db.query(models.FAQ).count() == 0:
        db.add_all([
            models.FAQ(question="Trường có bao nhiêu chỗ ở KTX?", answer="Ký túc xá Đại học Vinh hiện có tổng cộng khoảng 3.500 chỗ ở cho sinh viên.", category="Ký túc xá", order=1),
            models.FAQ(question="Học phí ngành Sư phạm có được miễn không?", answer="Có, toàn bộ sinh viên trúng tuyển ngành Sư phạm sẽ được Nhà nước miễn 100% học phí.", category="Học phí", order=2),
            models.FAQ(question="Hồ sơ xét tuyển cần những gì?", answer="Hồ sơ xét tuyển bao gồm: 1. Đơn đăng ký xét tuyển, 2. Bản sao Học bạ THPT, 3. Bản sao CMND/CCCD, 4. Bản sao Giấy chứng nhận tốt nghiệp tạm thời hoặc Bằng tốt nghiệp THPT.", category="Hồ sơ đăng ký", order=3),
            models.FAQ(question="Ngành nào có điểm chuẩn thấp nhất?", answer="Điểm chuẩn các năm thay đổi theo từng ngành. Thường các ngành thuộc khối Nông - Lâm - Ngư có mức điểm chuẩn tương đối dễ thở hơn.", category="Ngành học", order=4),
        ])
        db.commit()

    if db.query(models.AdmissionInfo).count() == 0:
        db.add_all([
            models.AdmissionInfo(title="Lịch trình tuyển sinh 2026", category="Lịch trình", content="Đăng ký xét tuyển: 01/07 – 30/07/2026. Công bố điểm chuẩn: 15/08/2026. Nhập học: 01/09 – 15/09/2026.", year=2026, order=1),
            models.AdmissionInfo(title="Phương thức xét tuyển", category="Phương thức xét tuyển", content="Trường xét tuyển theo 3 phương thức: (1) Xét tuyển thẳng, (2) Xét điểm thi THPT Quốc gia, (3) Xét học bạ THPT.", year=2026, order=2),
        ])
        db.commit()
