-- 台灣常見植物百科（初始資料）
INSERT INTO plant_species (scientific_name, common_names, family, default_watering_days, default_fertilizing_days, light_need, difficulty, description, source) VALUES
-- 多肉植物
('Echeveria elegans',         ARRAY['石蓮花','雪蓮'],          'Crassulaceae', 14, 30, 'high', 1, '台灣最常見的多肉植物，耐旱耐曬，葉片蓮座狀，春夏可開粉橘色花。', 'builtin'),
('Haworthia fasciata',        ARRAY['十二之卷','虎纹蘆薈'],     'Asphodelaceae', 14, 60, 'low',  2, '耐陰性強，適合室內光線不足處。葉片有白色橫斑紋。', 'builtin'),
('Aloe vera',                 ARRAY['蘆薈','庫拉索蘆薈'],       'Asphodelaceae', 10, 60, 'high', 1, '藥用價值高，肉質葉含黏液。需要充足日照。', 'builtin'),
('Sedum morganianum',         ARRAY['玉綴','松鼠尾'],           'Crassulaceae', 14, 45, 'high', 2, '懸垂型多肉，葉片易脫落，適合吊盆。', 'builtin'),
('Crassula ovata',            ARRAY['翡翠木','玉樹'],           'Crassulaceae', 14, 30, 'high', 1, '樹型多肉，象徵招財，生命力強。', 'builtin'),
('Kalanchoe blossfeldiana',   ARRAY['長壽花'],                 'Crassulaceae',  7, 30, 'high', 1, '開花期長，顏色多樣，台灣常見的室內盆栽。', 'builtin'),
-- 觀葉植物
('Monstera deliciosa',        ARRAY['龜背芋','電信蘭'],         'Araceae',        7, 30, 'medium', 2, '熱帶植物，葉片大且有特色孔洞，喜高濕度。', 'builtin'),
('Epipremnum aureum',         ARRAY['黃金葛','綠蘿'],           'Araceae',        7, 30, 'low',    1, '極耐陰，可水耕，台灣家庭最常見觀葉植物。', 'builtin'),
('Ficus lyrata',              ARRAY['琴葉榕','提琴葉榕'],       'Moraceae',       7, 30, 'high',   3, '葉片大如琴，喜好穩定環境，移動易落葉。', 'builtin'),
('Sansevieria trifasciata',   ARRAY['虎尾蘭','千歲蘭'],         'Asparagaceae',  14, 60, 'low',    1, '空氣淨化植物，極耐乾旱，容易照顧。', 'builtin'),
('Spathiphyllum wallisii',    ARRAY['白鶴芋','和平百合'],       'Araceae',        5, 30, 'low',    2, '喜高濕度，葉片下垂代表需要澆水。', 'builtin'),
('Pothos marble queen',       ARRAY['大理石紋葛','白金葛'],     'Araceae',        7, 30, 'medium', 1, '黃金葛的白斑變種，照顧方式相同。', 'builtin'),
('Aglaonema commutatum',      ARRAY['粗肋草','亮絲草'],         'Araceae',        7, 30, 'low',    1, '耐陰耐旱，葉色多樣，台灣辦公室常見。', 'builtin'),
('Dracaena fragrans',         ARRAY['香龍血樹','巴西鐵樹'],     'Asparagaceae',  10, 60, 'low',    1, '耐陰強，對空氣污染耐受力高。', 'builtin'),
('Calathea orbifolia',        ARRAY['圓葉孔雀竹芋'],           'Marantaceae',    5, 21, 'low',    4, '葉片花紋美麗，需高濕度，對自來水敏感，建議用過濾水。', 'builtin'),
-- 香草植物
('Ocimum basilicum',          ARRAY['羅勒','九層塔'],           'Lamiaceae',      2, 14, 'high',   1, '台灣料理必備香草，喜充足日照，夏天生長旺盛。', 'builtin'),
('Mentha spicata',            ARRAY['薄荷','留蘭香'],           'Lamiaceae',      2, 14, 'medium', 1, '生命力旺盛，容易擴展，建議單獨種植。', 'builtin'),
('Rosmarinus officinalis',    ARRAY['迷迭香'],                 'Lamiaceae',      7, 30, 'high',   2, '耐旱，喜乾燥，台灣冬天易爛根。', 'builtin'),
-- 花卉
('Phalaenopsis amabilis',     ARRAY['白色蝴蝶蘭','台灣蝴蝶蘭'], 'Orchidaceae',   7, 30, 'medium', 3, '台灣原生種，需要透氣根部介質，忌根部積水。', 'builtin'),
('Anthurium andraeanum',      ARRAY['火鶴花','紅掌'],           'Araceae',        5, 21, 'medium', 2, '佛焰苞鮮紅，觀賞期長，需高濕度。', 'builtin'),
-- 木本植物
('Ficus benjamina',           ARRAY['垂榕','班葉垂榕'],         'Moraceae',       5, 30, 'medium', 2, '台灣常見景觀樹，室內移動易落葉，需穩定環境。', 'builtin'),
('Cycas revoluta',            ARRAY['蘇鐵','鳳尾蕉'],           'Cycadaceae',    14, 90, 'high',   2, '生長緩慢，葉展開後硬挺，象徵長壽。', 'builtin'),
-- 蕨類
('Nephrolepis exaltata',      ARRAY['波士頓腎蕨','蓬萊蕨'],     'Lomariopsidaceae', 3, 30, 'medium', 2, '喜高濕度，適合浴室，葉片下垂如瀑布。', 'builtin'),
('Asplenium nidus',           ARRAY['鳥巢蕨','台灣山蘇'],       'Aspleniaceae',   5, 30, 'low',    2, '台灣原生蕨類，適應室內環境，葉片寬大翠綠。', 'builtin');
