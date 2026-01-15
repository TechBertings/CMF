import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const PartnerFunction = () => {
  const config = {
    tableName: 'PartnerFunction',
    title: 'PartnerFunction',
    singularTitle: 'PartnerFunction',
    codePrefix: 'PartnerFunction',
    codeField: 'PartnerFunctionCode',
    nameField: 'PartnerFunction',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default PartnerFunction;