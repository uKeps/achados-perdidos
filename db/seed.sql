-- O administrador já nasce cadastrado no banco: ninguém vira admin pela API.
-- Troque o uid pelo UID do usuário no Firebase (Authentication > Usuários > coluna "UID do usuário").
INSERT INTO usuarios (uid, email, admin)
VALUES ('tULW6J3khQbCUUpzxZuhFFg1uXy1', 'bullkemwei@gmail.com', true)
ON CONFLICT (uid) DO UPDATE SET admin = true;
