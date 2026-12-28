// Tipos dos endpoints /api/v1/admin/** (fonte: docs/api/swagger.json). O swagger não descreve as respostas,
// então os tipos de resposta ficam soltos (`unknown`) até serem confirmados contra a API.

export const METODO_PAGAMENTO = { Pix: 1, CartaoCredito: 2, Boleto: 3 } as const;
export type MetodoPagamento = (typeof METODO_PAGAMENTO)[keyof typeof METODO_PAGAMENTO];

export const STATUS_PAGAMENTO = { Pendente: 0, Pago: 1, Falhou: 2, Estornado: 3, Cancelado: 4 } as const;
export type StatusPagamento = (typeof STATUS_PAGAMENTO)[keyof typeof STATUS_PAGAMENTO];

export const STATUS_ASSINATURA = {
  Pendente: 0,
  Ativa: 1,
  Cancelada: 2,
  Expirada: 3,
  Bloqueada: 4,
  Cortesia: 5,
  Trial: 999,
} as const;
export type StatusAssinatura = (typeof STATUS_ASSINATURA)[keyof typeof STATUS_ASSINATURA];

// O 3 (Proposta) foi extinto na API e não é reaproveitado.
export const STATUS_PROSPECT = { Novo: 1, EmContato: 2, Convertido: 4, Perdido: 5, EmTeste: 6, NaoExiste: 7 } as const;
export type StatusProspect = (typeof STATUS_PROSPECT)[keyof typeof STATUS_PROSPECT];

export const RESULTADO_PROSPECT = {
  AguardandoRetorno: 1,
  NaoRespondeu: 2,
  FalarDepois: 3,
  TemInteresse: 4,
  VisitaMarcada: 5,
  ComecouTeste: 6,
  AcompanhamentoFeito: 7,
  VirouCliente: 8,
  SemInteresse: 9,
  NumeroErrado: 10,
  LocalNaoExiste: 11,
  Reabrir: 12,
} as const;
export type ResultadoProspect = (typeof RESULTADO_PROSPECT)[keyof typeof RESULTADO_PROSPECT];

// 1 a 5: motivos de Perdido. 11 a 13: motivos de Não existe.
export const MOTIVO_PROSPECT = {
  JaUsaOutroSistema: 1,
  PrecisaDeImpressora: 2,
  Preco: 3,
  NaoQuerMudarAgora: 4,
  Outro: 5,
  FechouDefinitivamente: 11,
  MudouDeRamo: 12,
  SemEstacionamentoNoEndereco: 13,
} as const;
export type MotivoProspect = (typeof MOTIVO_PROSPECT)[keyof typeof MOTIVO_PROSPECT];

export const CANAL_PROSPECT = { WhatsApp: 1, Ligacao: 2 } as const;
export type CanalProspect = (typeof CANAL_PROSPECT)[keyof typeof CANAL_PROSPECT];

// 1 a 3: Novo. 4 a 6: Em contato. 7 e 8: Em teste.
export const GRUPO_PROSPECT = {
  MinhaCarteira: 1,
  OutrasCarteiras: 2,
  Disponiveis: 3,
  Atrasados: 4,
  ParaHoje: 5,
  Proximos: 6,
  PrecisamDeAtencao: 7,
  EmDia: 8,
} as const;
export type GrupoProspect = (typeof GRUPO_PROSPECT)[keyof typeof GRUPO_PROSPECT];

// Autenticação
export type AdminPrimeiroAcessoRequest = { email: string };
export type AdminDefinirSenhaRequest = { token: string; novaSenha: string };
export type AdminLoginRequest = { email: string; senha: string };
export type AdminCodigoRequest = { codigo: string };
export type AdminRefreshRequest = { refreshToken: string };

// Assinatura
export type MotivoRequest = { motivo?: string | null };
export type EstenderTrialRequest = { dias: number; motivo?: string | null };
export type AlterarPlanoRequest = {
  planoAdesaoId: number;
  valorContratado?: number | null;
  metodoPagamento: MetodoPagamento;
  primeiroVencimento?: string | null;
  motivo?: string | null;
};

// Financeiro
export type Paginacao = { pagina?: number; tamanhoPagina?: number };

export type ListarCobrancasParams = Paginacao & {
  status?: StatusPagamento;
  metodo?: MetodoPagamento;
  empresaGuid?: string;
  emAtraso?: boolean;
  vencimentoDe?: string;
  vencimentoAte?: string;
  pagamentoDe?: string;
  pagamentoAte?: string;
};
export type LancarCobrancaRequest = {
  empresaGuid: string;
  valor: number;
  vencimento: string;
  metodoPagamento: MetodoPagamento;
  observacao?: string | null;
};
export type BaixaCobrancaRequest = {
  dataPagamento?: string | null;
  metodoPagamento: MetodoPagamento;
  valorPago?: number | null;
  observacao?: string | null;
  // Padrão true no back.
  gerarProxima?: boolean;
};
export type RecebimentosParams = { de?: string; ate?: string; agrupar?: string };
export type PrevisaoParams = { meses?: number };

// Painel
export type ListarEmpresasParams = Paginacao & {
  busca?: string;
  status?: StatusAssinatura;
  planoAdesaoId?: number;
  vencendoEmDias?: number;
  inadimplente?: boolean;
  incluirConveniadas?: boolean;
};
export type ListarTrialsParams = { vencendoEmDias?: number; vencidos?: boolean };
export type ListarAuditoriaParams = Paginacao & { empresaGuid?: string };

// Prospecção
export type ProspectRequest = {
  nome: string;
  cnpj?: string | null;
  contatoNome?: string | null;
  email?: string | null;
  telefone?: string | null;
  cidade?: string | null;
  uf?: string | null;
  observacao?: string | null;
};
export type FiltrosProspeccao = { busca?: string; cidade?: string; uf?: string; responsavelGuid?: string };
export type ListarProspectsParams = Paginacao &
  FiltrosProspeccao & { status?: StatusProspect; grupo?: GrupoProspect };
export type ResumoProspeccaoParams = FiltrosProspeccao;
export type LocalidadesProspeccaoParams = { status?: StatusProspect; responsavelGuid?: string; uf?: string };
export type LoteProspeccaoParams = Pick<FiltrosProspeccao, "busca" | "cidade" | "uf">;
export type AlterarStatusProspectRequest = {
  status: StatusProspect;
  empresaGuid?: string | null;
  motivo?: MotivoProspect | null;
  anotacao?: string | null;
};
export type RegistrarResultadoProspectRequest = {
  resultado: ResultadoProspect;
  canal?: CanalProspect | null;
  data?: string | null; // yyyy-MM-dd; vazio = prazo padrão
  hora?: string | null; // HH:mm
  motivo?: MotivoProspect | null;
  anotacao?: string | null;
  empresaGuid?: string | null;
};
export type ProspectQualificacaoRequest = {
  vagas?: string | null;
  sistemaAtual?: string | null;
  decisor?: string | null;
  maiorProblema?: string | null;
};
export type ProspectInteracaoRequest = { anotacao: string; data?: string | null };

// Respostas (formato observado em chamadas reais; campos nulos aparecem como `null`).
// Listas que vieram vazias na observação (cobranças, histórico, administradores, períodos, meses,
// interações, inadimplentes) ficam como Registro genérico até haver dados reais para tipar.
export type Registro = Record<string, unknown>;

export type AdminSessao = { adminGuid: string; nome: string; email: string; dataUltimoLogin: string };

export type AdminLoginResponse = {
  authenticated: boolean;
  message: string;
  requiresTwoFactor: boolean;
  requiresTwoFactorSetup: boolean;
  stepToken: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: string;
  refreshExpiresAt: string | null;
  admin: AdminSessao | null;
};

export type Configurar2faResponse = { segredo: string; otpAuthUri: string };

export type PaginaAdmin<T> = { items: T[]; page: number; pageSize: number; totalRecords: number; totalPages: number };

export type DashboardAdmin = {
  empresasTotal: number;
  empresasAtivas: number;
  empresasNovasNoMes: number;
  empresasConveniadas: number;
  assinaturasPorStatus: { status: StatusAssinatura; statusDescricao: string; quantidade: number }[];
  trialsAtivos: number;
  trialsVencendoEm3Dias: number;
  trialsVencendoEm7Dias: number;
  trialsVencidos: number;
  assinaturasAtivas: number;
  cortesias: number;
  mrr: number;
  recebidoNoMes: number;
  quantidadeRecebidaNoMes: number;
  aReceberNoMes: number;
  quantidadeAReceberNoMes: number;
  emAtraso: number;
  quantidadeEmAtraso: number;
  empresasInadimplentes: number;
  cancelamentosNoMes: number;
  trialsEncerrados: number;
  convertidasDoTrial: number;
  taxaConversaoTrial: number;
};

export type EmpresaResumo = {
  empresaId: number;
  empresaGuid: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  tipoEmpresa: number;
  cidade: string;
  estado: string;
  ativo: boolean;
  dataCriacao: string;
  assinaturaId: number | null;
  statusAssinatura: StatusAssinatura | null;
  statusAssinaturaDescricao: string | null;
  planoAdesaoId: number | null;
  plano: string | null;
  valorContratado: number | null;
  dataFimTrial: string | null;
  dataProximaCobranca: string | null;
  diasParaVencer: number | null;
  quantidadeEmAtraso: number;
  valorEmAtraso: number;
  dataUltimoPagamento: string | null;
};

export type EmpresaDetalhe = EmpresaResumo & {
  telefone: string | null;
  site: string | null;
  logradouro: string | null;
  numero: string | null;
  bairro: string | null;
  cep: string | null;
  dataInicioAssinatura: string | null;
  dataCancelamento: string | null;
  motivoCancelamento: string | null;
  validadeDuracaoMeses: number | null;
  administradores: Registro[];
  uso: {
    usuariosAtivos: number;
    mensalistasAtivos: number;
    veiculosNoPatio: number;
    entradasUltimos30Dias: number;
    ultimaEntrada: string | null;
  };
  historico: Registro[];
  cobrancas: Cobranca[];
};

export type TrialAdmin = {
  empresaGuid: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  dataInicio: string;
  dataFimTrial: string;
  diasRestantes: number;
  administradorNome: string;
  administradorEmail: string;
  administradorCelular: string;
  entradasUltimos30Dias: number;
  ultimaEntrada: string | null;
};

export type AuditoriaAdmin = {
  adminAuditoriaId: number;
  adminNome: string;
  acao: string;
  entidade: string;
  entidadeId: number;
  empresaGuid: string | null;
  razaoSocial: string | null;
  detalhe: string;
  motivo: string | null;
  ip: string;
  data: string;
};

export type RecebimentosResponse = {
  de: string;
  ate: string;
  agrupamento: string;
  total: number;
  quantidade: number;
  periodos: Registro[];
};

export type PrevisaoResponse = {
  emAtraso: number;
  quantidadeEmAtraso: number;
  totalPrevisto: number;
  meses: Registro[];
};

export type Prospect = {
  prospectId: number;
  nome: string;
  cnpj: string | null;
  contatoNome: string | null;
  email: string | null;
  telefone: string | null;
  cidade: string | null;
  uf: string | null;
  observacao: string | null;
  status: StatusProspect;
  statusDescricao: string;
  empresaId: number | null;
  empresaGuid: string | null;
  empresaRazaoSocial: string | null;
  adminNome: string;
  dataCriacao: string;
  dataAlteracao: string | null;
  dataUltimaInteracao: string | null;
  // Carteira: sem responsável = disponível.
  responsavelId: number | null;
  responsavelGuid: string | null;
  responsavelNome: string | null;
  minhaCarteira: boolean;
  grupo: GrupoProspect | null;
  // Próxima ação: data "yyyy-MM-dd" e hora "HH:mm".
  proximaAcao: number | null;
  proximaAcaoDescricao: string | null;
  proximaAcaoData: string | null;
  proximaAcaoHora: string | null;
  tentativas: number;
  respondeu: boolean;
  motivo: MotivoProspect | null;
  motivoDescricao: string | null;
  // "Para entender o negócio".
  vagas: string | null;
  sistemaAtual: string | null;
  decisor: string | null;
  maiorProblema: string | null;
  // Teste.
  dataInicioTeste: string | null;
  diasRestantesTeste: number | null;
  entradasUltimos7Dias: number | null;
  ultimaEntrada: string | null;
  diasSemEntrada: number | null;
  usoParado: boolean | null;
  usoDescricao: string | null;
  // Só vem preenchido no detalhe (GET /prospeccao/{id}).
  interacoes: ProspectInteracao[] | null;
};

export type OpcaoProspeccao = { id: number; descricao: string };
export type StatusOpcaoProspeccao = OpcaoProspeccao & { resultados: ResultadoProspect[] };
export type ResultadoOpcaoProspeccao = OpcaoProspeccao & { diasPadrao: number | null };
export type OpcoesProspeccao = {
  tamanhoLote: number;
  maximoTentativas: number;
  diasPausa: number;
  diasTeste: number;
  diasUsoParado: number;
  status: StatusOpcaoProspeccao[];
  resultados: ResultadoOpcaoProspeccao[];
  canais: OpcaoProspeccao[];
  motivosPerda: OpcaoProspeccao[];
  motivosNaoExiste: OpcaoProspeccao[];
};
export type ResponsavelProspeccao = { adminGuid: string; nome: string; logado: boolean };
export type ResumoProspeccaoItem = { status: StatusProspect; descricao: string; quantidade: number };
export type LocalidadeProspeccao = { uf: string; cidade: string | null; quantidade: number };
export type LocalidadesProspeccao = { total: number; itens: LocalidadeProspeccao[] };
export type GrupoProspectTotal = { grupo: GrupoProspect; descricao: string; quantidade: number };
export type PaginaProspects = PaginaAdmin<Prospect> & { grupos: GrupoProspectTotal[] };

// --- Formatos NÃO observados na API real (a base ainda não tem esses dados). ---
// Os campos abaixo são palpites a partir dos nomes dos pedidos e das respostas vizinhas. As telas
// só leem o que está aqui de forma tolerante (valor ausente vira "—"); confirmar contra a API.

export type Cobranca = {
  cobrancaId: number;
  empresaGuid?: string | null;
  razaoSocial?: string | null;
  nomeFantasia?: string | null;
  valor: number;
  valorPago?: number | null;
  vencimento: string;
  dataPagamento?: string | null;
  metodoPagamento?: MetodoPagamento | null;
  status: StatusPagamento;
  observacao?: string | null;
};

export type Plano = {
  planoAdesaoId: number;
  plano: string;
  tipoPeriodoPlano: number;
  tipoPeriodoPlanoDescricao: string;
  validadeDuracaoMeses: number;
  valor: number;
  valorPromocional: number | null;
  emPromocao: boolean;
  valorAtual: number;
  ordemExibicao: number;
};

export type Inadimplente = {
  empresaGuid: string;
  razaoSocial?: string | null;
  nomeFantasia?: string | null;
  valorEmAtraso: number;
  quantidadeEmAtraso: number;
};

export type ProspectInteracao = {
  prospectInteracaoId: number;
  adminNome: string | null;
  // Nulos nos registros antigos (só anotação).
  resultado: ResultadoProspect | null;
  resultadoDescricao: string | null;
  canal: CanalProspect | null;
  canalDescricao: string | null;
  motivo: MotivoProspect | null;
  motivoDescricao: string | null;
  anotacao: string | null;
  data: string;
};
