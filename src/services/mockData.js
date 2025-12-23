export const MOCK_TABLES = [
    {
        id: 't1',
        name: 'TB_CUST_INFO',
        comment: '고객기본정보',
        columns: [
            { name: 'CUST_ID', type: 'VARCHAR(20)', comment: '고객ID', pk: true },
            { name: 'CUST_NM', type: 'VARCHAR(50)', comment: '고객명', pk: false },
            { name: 'BIRTH_DT', type: 'CHAR(8)', comment: '생년월일', pk: false },
            { name: 'GENDER', type: 'CHAR(1)', comment: '성별', pk: false },
            { name: 'JOIN_DT', type: 'DATE', comment: '가입일자', pk: false },
        ],
        sampleData: [
            { CUST_ID: 'C0001', CUST_NM: '홍길동', BIRTH_DT: '19900101', GENDER: 'M', JOIN_DT: '2023-01-15' },
            { CUST_ID: 'C0002', CUST_NM: '김영희', BIRTH_DT: '19920505', GENDER: 'F', JOIN_DT: '2023-02-20' },
            { CUST_ID: 'C0003', CUST_NM: '이철수', BIRTH_DT: '19851225', GENDER: 'M', JOIN_DT: '2023-03-10' },
        ],
        bizMeta: {
            name: '고객 기본 정보',
            desc: '서비스 가입 고객의 인적 사항 및 가입 정보를 관리하는 테이블',
            owner: '마케팅팀',
            keywords: ['고객', '회원', '가입자', '인구통계'],
            functions: '만 나이 계산: FLOOR(MONTHS_BETWEEN(SYSDATE, TO_DATE(BIRTH_DT, "YYYYMMDD")) / 12)'
        }
    },
    {
        id: 't2',
        name: 'TB_PROD_MST',
        comment: '상품마스터',
        columns: [
            { name: 'PROD_CD', type: 'VARCHAR(10)', comment: '상품코드', pk: true },
            { name: 'PROD_NM', type: 'VARCHAR(100)', comment: '상품명', pk: false },
            { name: 'PRICE', type: 'NUMBER(10)', comment: '단가', pk: false },
            { name: 'CAT_CD', type: 'VARCHAR(5)', comment: '카테고리코드', pk: false },
        ],
        sampleData: [
            { PROD_CD: 'P001', PROD_NM: '프리미엄 구독권', PRICE: 15000, CAT_CD: 'SUB' },
            { PROD_CD: 'P002', PROD_NM: '데이터 추가 패킷', PRICE: 5000, CAT_CD: 'DAT' },
            { PROD_CD: 'P003', PROD_NM: '클라우드 스토리지 100GB', PRICE: 3000, CAT_CD: 'CLD' },
        ],
        bizMeta: {
            name: '상품 마스터',
            desc: '판매 가능한 상품의 기본 정보 및 가격 정책을 관리하는 테이블',
            owner: '상품기획팀',
            keywords: ['상품', '서비스', '가격', '카테고리'],
            functions: '부가세 포함 가격: PRICE * 1.1'
        }
    },
    {
        id: 't3',
        name: 'TB_ORD_HIST',
        comment: '주문이력',
        columns: [
            { name: 'ORD_NO', type: 'VARCHAR(20)', comment: '주문번호', pk: true },
            { name: 'CUST_ID', type: 'VARCHAR(20)', comment: '고객ID', pk: false },
            { name: 'PROD_CD', type: 'VARCHAR(10)', comment: '상품코드', pk: false },
            { name: 'ORD_DT', type: 'DATE', comment: '주문일시', pk: false },
            { name: 'AMT', type: 'NUMBER(12)', comment: '주문금액', pk: false },
        ],
        sampleData: [
            { ORD_NO: 'O20231001001', CUST_ID: 'C0001', PROD_CD: 'P001', ORD_DT: '2023-10-01 10:00:00', AMT: 15000 },
            { ORD_NO: 'O20231001002', CUST_ID: 'C0002', PROD_CD: 'P002', ORD_DT: '2023-10-01 11:30:00', AMT: 5000 },
            { ORD_NO: 'O20231002001', CUST_ID: 'C0001', PROD_CD: 'P003', ORD_DT: '2023-10-02 09:15:00', AMT: 3000 },
        ],
        bizMeta: {
            name: '주문 이력',
            desc: '고객의 상품 구매 내역을 시계열로 기록한 트랜잭션 테이블',
            owner: '영업팀',
            keywords: ['주문', '구매', '매출', '거래'],
            functions: '일별 매출 집계: SUM(AMT) GROUP BY TRUNC(ORD_DT)'
        }
    }
];

export const MOCK_DICTIONARY = [
    { id: 1, name: '공통코드그룹', desc: '회사가 공통적으로 사용하는 코드들의 그룹핑', owner: '신재율', keyword: '공통코드, 코드, 코드그룹', function: '' },
    { id: 2, name: '공통코드', desc: '회사가 공통코드 그룹의 분류 안에서 실제 사용할 번호로 이루어진 코드', owner: '신재율', keyword: '공통코드, 코드', function: '' },
    { id: 3, name: '공통코드명', desc: '공통코드의 구체적인 의미를 설명하는 키워드', owner: '신재율', keyword: '공통코드, 코드, 코드명', function: '' },
    { id: 4, name: '조직', desc: '회사 내 구성원으로 이루어진 업무 실행 단위', owner: '신재율', keyword: '', function: '' },
    { id: 5, name: '부서', desc: '회사 부문 내에 하위 조직', owner: '신재율', keyword: '', function: '' },
    { id: 6, name: '조직장', desc: '부서를 책임 지는 사람', owner: '신재율', keyword: '조직장, 부서장', function: '' },
    { id: 7, name: '팀', desc: '부서 내 세부 단위 조직', owner: '신재율', keyword: '', function: '' },
    { id: 8, name: '담당', desc: '팀을 책임지는 사람', owner: '신재율', keyword: '담당, 팀장', function: '' },
    { id: 9, name: '자사인력', desc: '자사에 소속된 인력을 의미', owner: '신재율', keyword: '자사, 인력', function: '' },
    { id: 10, name: '사번', desc: '구성원을 구분할 수 있는 일련번호의 값', owner: '신재율', keyword: '', function: '' },
    { id: 11, name: '직무', desc: '구성원이 맡은 업무', owner: '신재율', keyword: '', function: '' },
];
