import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const Incoterms = () => {
  const config = {
    tableName: 'Incoterms',
    title: 'Incoterms',
    singularTitle: 'Incoterms',
    codePrefix: 'Incoterms',
    codeField: 'IncotermsCode',
    nameField: 'Incoterms',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default Incoterms;