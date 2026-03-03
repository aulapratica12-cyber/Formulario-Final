document.addEventListener('DOMContentLoaded', () => {
    // Ano automático no rodapé
    document.getElementById('currentYear').textContent = new Date().getFullYear();

    const form = document.getElementById('cadastroForm');
    const cpfInput = document.getElementById('cpf');
    const cepInput = document.getElementById('cep');
    const senhaInput = document.getElementById('senha');
    const confirmarInput = document.getElementById('confirmarSenha');
    const toggleSenha = document.getElementById('toggleSenha');

    // Máscara e bloqueio de caracteres para CPF
    cpfInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, ''); // Remove tudo que não é número
        if (value.length <= 11) {
            value = value.replace(/(\+d{3})(\d)/, "$1.$2");
            e.target.value = value.replace(/^(\d{3})(\d{3})(\d{3})(\d{2}).*/, "$1.$2.$3-$4");
        }
    });

    // Máscara CEP
    cepInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        e.target.value = value.replace(/^(\d{5})(\d{3}).*/, "$1-$2");
    });

    // Toggle Senha
    toggleSenha.addEventListener('click', () => {
        const type = senhaInput.getAttribute('type') === 'password' ? 'text' : 'password';
        senhaInput.setAttribute('type', type);
    });

    // API ViaCEP
    document.getElementById('buscarCep').addEventListener('click', async (e) => {
        e.preventDefault();
        const cep = cepInput.value.replace(/\D/g, '');
        if (cep.length === 8) {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await response.json();
            if (!data.erro) {
                document.getElementById('rua').value = data.logradouro;
                document.getElementById('bairro').value = data.bairro;
                document.getElementById('cidade').value = data.localidade;
                document.getElementById('estado').value = data.uf;
            } else {
                alert("CEP não encontrado.");
            }
        }
    });

    // Validador de CPF
    function validarCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
        // Lógica simplificada de dígitos verificadores
        let add = 0;
        for (let i = 0; i < 9; i++) add += parseInt(cpf.charAt(i)) * (10 - i);
        let rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(9))) return false;
        add = 0;
        for (let i = 0; i < 10; i++) add += parseInt(cpf.charAt(i)) * (11 - i);
        rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        return rev === parseInt(cpf.charAt(10));
    }

    // Validador de Senha (RegEx)
    function validarSenha(senha) {
        const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return regex.test(senha);
    }

    // Evento de Envio
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        // Resetar erros
        document.querySelectorAll('.input-group').forEach(el => el.classList.remove('invalid'));

        // Validar CPF
        if (!validarCPF(cpfInput.value)) {
            cpfInput.parentElement.classList.add('invalid');
            isValid = false;
        }

        // Validar Senha
        if (!validarSenha(senhaInput.value)) {
            senhaInput.parentElement.parentElement.classList.add('invalid');
            isValid = false;
        }

        // Validar Confirmação
        if (senhaInput.value !== confirmarInput.value) {
            confirmarInput.parentElement.classList.add('invalid');
            isValid = false;
        }

        // Campos obrigatórios nativos
        form.querySelectorAll('[required]').forEach(input => {
            if (!input.value) {
                input.parentElement.classList.add('invalid');
                isValid = false;
            }
        });

        if (isValid) {
            // Calcular Idade
            const nascimento = new Date(document.getElementById('dataNascimento').value);
            const hoje = new Date();
            let idade = hoje.getFullYear() - nascimento.getFullYear();
            const m = hoje.getMonth() - nascimento.getMonth();
            if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) idade--;

            // Salvar dados para a próxima página
            const dados = {
                apelido: document.getElementById('apelido').value,
                idade: idade
            };
            localStorage.setItem('usuarioDados', JSON.stringify(dados));

            // Redirecionamento
            window.location.href = 'resultado.html';
        }
    });
});


