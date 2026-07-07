let movimentacoes = JSON.parse(localStorage.getItem("movimentacoes")) || [];

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function adicionarMovimentacao() {
  const descricao = document.getElementById("descricao").value.trim();
  const valor = Number(document.getElementById("valor").value);
  const tipo = document.getElementById("tipo").value;

  if (descricao === "" || valor <= 0) {
    alert("Preencha a descrição e um valor válido.");
    return;
  }

  const movimentacao = {
    id: Date.now(),
    descricao,
    valor,
    tipo,
    data: new Date().toLocaleDateString("pt-BR")
  };

  movimentacoes.push(movimentacao);

  salvarDados();
  atualizarTela();

  document.getElementById("descricao").value = "";
  document.getElementById("valor").value = "";
  document.getElementById("tipo").value = "receita";
}

function excluirMovimentacao(id) {
  const confirmar = confirm("Deseja excluir esta movimentação?");

  if (!confirmar) return;

  movimentacoes = movimentacoes.filter((item) => item.id !== id);

  salvarDados();
  atualizarTela();
}

function salvarDados() {
  localStorage.setItem("movimentacoes", JSON.stringify(movimentacoes));
}

function atualizarTela() {
  const lista = document.getElementById("listaMovimentacoes");
  const saldoElemento = document.getElementById("saldo");
  const receitasElemento = document.getElementById("receitas");
  const despesasElemento = document.getElementById("despesas");
  const qtdReceitasElemento = document.getElementById("qtdReceitas");
  const qtdDespesasElemento = document.getElementById("qtdDespesas");

  const pesquisa = document.getElementById("pesquisa").value.toLowerCase();
  const filtro = document.getElementById("filtro").value;

  const barraReceitas = document.getElementById("barraReceitas");
  const barraDespesas = document.getElementById("barraDespesas");
  const percentualReceitas = document.getElementById("percentualReceitas");
  const percentualDespesas = document.getElementById("percentualDespesas");

  lista.innerHTML = "";

  let totalReceitas = 0;
  let totalDespesas = 0;
  let qtdReceitas = 0;
  let qtdDespesas = 0;

  const movimentacoesFiltradas = movimentacoes.filter((item) => {
    const descricaoMatch = item.descricao
      .toLowerCase()
      .includes(pesquisa);

    const tipoMatch =
      filtro === "todos" || item.tipo === filtro;

    return descricaoMatch && tipoMatch;
  });

  movimentacoesFiltradas.forEach((item) => {
    if (item.tipo === "receita") {
      totalReceitas += item.valor;
      qtdReceitas++;
    } else {
      totalDespesas += item.valor;
      qtdDespesas++;
    }

    const li = document.createElement("li");
    li.classList.add("item", item.tipo);

    const sinal = item.tipo === "receita" ? "+" : "-";

    li.innerHTML = `
      <div>
        <span>${sinal} ${item.descricao}</span>
        <small>${item.data || "Sem data"}</small>
      </div>

      <strong>${formatarMoeda(item.valor)}</strong>

      <button class="delete" onclick="excluirMovimentacao(${item.id})">
        Excluir
      </button>
    `;

    lista.appendChild(li);
  });

  const saldo = totalReceitas - totalDespesas;

  saldoElemento.innerText = formatarMoeda(saldo);
  receitasElemento.innerText = formatarMoeda(totalReceitas);
  despesasElemento.innerText = formatarMoeda(totalDespesas);

  qtdReceitasElemento.innerText = qtdReceitas;
  qtdDespesasElemento.innerText = qtdDespesas;

  const totalGeral = totalReceitas + totalDespesas;

  const porcentagemReceitas =
    totalGeral === 0 ? 0 : (totalReceitas / totalGeral) * 100;

  const porcentagemDespesas =
    totalGeral === 0 ? 0 : (totalDespesas / totalGeral) * 100;

  barraReceitas.style.width = `${porcentagemReceitas}%`;
  barraDespesas.style.width = `${porcentagemDespesas}%`;

  percentualReceitas.innerText = `${porcentagemReceitas.toFixed(0)}%`;
  percentualDespesas.innerText = `${porcentagemDespesas.toFixed(0)}%`;
}
function exportarCSV() {
  if (movimentacoes.length === 0) {
    alert("Não há movimentações para exportar.");
    return;
  }

  let csv = "Descrição,Valor,Tipo,Data\n";

  movimentacoes.forEach((item) => {
    csv += `${item.descricao},${item.valor},${item.tipo},${item.data}\n`;
  });

  const arquivo = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const link = document.createElement("a");
  const url = URL.createObjectURL(arquivo);

  link.setAttribute("href", url);
  link.setAttribute("download", "relatorio-financeflow.csv");
  link.style.display = "none";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

atualizarTela();