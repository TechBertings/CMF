import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const DistributionChannel = () => {
  const config = {
    tableName: 'DistributionChannel',
    title: 'DistributionChannel',
    singularTitle: 'DistributionChannel',
    codePrefix: 'DC',
    codeField: 'DistributionChannelCode',
    nameField: 'DistributionChannel',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default DistributionChannel;